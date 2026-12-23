"use server"
// Merge an "Export data" file into the signed-in user's account, in two
// steps: previewImport() shows what would be added (writes nothing), then
// importMyData() writes it minus the rows the user deleted from the preview.
// The server re-plans on import; the preview is never trusted as input.
import { randomUUID } from "node:crypto"
import * as z from "zod"
import { refresh, updateTag } from "next/cache"
import requireUser from "@/lib/auth/getCurrentUser"
import { invalidateUserData } from "@/lib/user-cache"
import { prisma } from "@/lib/prisma"
import {
    exportFileSchema,
    fileIds,
    planImport,
    type ImportPreview,
    type ImportSummary,
} from "@/lib/user/import"

type Failure = { success: false; error: string }

async function plan(json: string, exclude: string[]) {
    const user = await requireUser()

    let raw: unknown
    try {
        raw = JSON.parse(json)
    } catch {
        return { error: "That file isn't valid JSON." }
    }
    const parsed = exportFileSchema.safeParse(raw)
    if (!parsed.success) {
        const issue = parsed.error.issues[0]
        return {
            error: `Not an Expensify export (problem at ${issue?.path.join(".") || "top level"}).`,
        }
    }
    const file = parsed.data

    // which of the file's ids already exist, and whose they are
    const ids = { in: fileIds(file) }
    const owned = { where: { id: ids }, select: { id: true, userId: true } }
    const [cats, exps, incs, buds, recs, debts, payments, myCats, myBudgets] =
        await Promise.all([
            prisma.categories.findMany(owned),
            prisma.expenses.findMany(owned),
            prisma.incomes.findMany(owned),
            prisma.budgets.findMany(owned),
            prisma.recurringExpenses.findMany(owned),
            prisma.debts.findMany(owned),
            prisma.debtPayments.findMany({
                where: { id: ids },
                select: { id: true, debt: { select: { userId: true } } },
            }),
            prisma.categories.findMany({
                where: { userId: user.id },
                select: { id: true, name: true },
            }),
            prisma.budgets.findMany({
                where: { userId: user.id },
                select: { categoryId: true },
            }),
        ])
    const ownIds = new Set<string>()
    const takenIds = new Set<string>()
    for (const r of [
        ...[cats, exps, incs, buds, recs, debts].flat(),
        ...payments.map((p) => ({ id: p.id, userId: p.debt.userId })),
    ]) {
        ;(r.userId === user.id ? ownIds : takenIds).add(r.id)
    }

    return planImport(file, {
        userId: user.id,
        ownIds,
        takenIds,
        categoryIdByName: new Map(myCats.map((c) => [c.name.toLowerCase(), c.id])),
        budgetKeys: new Set(myBudgets.map((b) => b.categoryId ?? "overall")),
        exclude: new Set(exclude),
        newId: randomUUID,
    })
}

const excludeSchema = z.array(z.uuid()).max(300_000)

// rows per INSERT: keeps each statement well under Postgres' 65k bind-param
// limit (the widest table has ~13 columns) and each round trip short
const BATCH = 1000

/**
 * What importing this file would add. Writes nothing. Removals in the
 * preview are applied in the browser (applyRemovals), not sent back here.
 */
export async function previewImport(
    json: string
): Promise<{ success: true; preview: ImportPreview } | Failure> {
    const result = await plan(json, [])
    if ("error" in result) return { success: false, error: result.error }
    return { success: true, preview: result.preview }
}

/** Import the file, leaving out `exclude` (file ids deleted in the preview). */
export async function importMyData(
    json: string,
    exclude: string[] = []
): Promise<{ success: true; summary: ImportSummary } | Failure> {
    const ex = excludeSchema.safeParse(exclude)
    if (!ex.success) return { success: false, error: "Invalid request." }
    const result = await plan(json, ex.data)
    if ("error" in result) return { success: false, error: result.error }
    const { rows, summary } = result

    try {
        // still ONE transaction (all-or-nothing), just batched inserts inside.
        // ponytail: 60s cap sized for the 4mb body limit; a bigger import
        // needs a background job, not a longer timeout
        await prisma.$transaction(
            async (tx) => {
                const insert = async <T,>(
                    create: (args: { data: T[] }) => Promise<unknown>,
                    data: T[]
                ) => {
                    for (let i = 0; i < data.length; i += BATCH) {
                        await create({ data: data.slice(i, i + BATCH) })
                    }
                }
                // parents before children (category -> expense, debt -> payment)
                await insert((a) => tx.categories.createMany(a), rows.categories)
                await insert((a) => tx.expenses.createMany(a), rows.expenses)
                await insert((a) => tx.incomes.createMany(a), rows.incomes)
                await insert((a) => tx.budgets.createMany(a), rows.budgets)
                await insert((a) => tx.recurringExpenses.createMany(a), rows.recurring)
                await insert((a) => tx.debts.createMany(a), rows.debts)
                await insert((a) => tx.debtPayments.createMany(a), rows.payments)
            },
            { timeout: 60_000 }
        )
    } catch (error) {
        console.error("importMyData failed:", error)
        return {
            success: false,
            error: "Import failed; nothing was changed. Try again.",
        }
    }

    updateTag("categories")
    invalidateUserData((await requireUser()).id) // cached per request
    refresh()
    return { success: true, summary }
}
