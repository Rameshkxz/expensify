"use server"
// Income: one month at a time, plus that month's spending for "saved".
// Every action is scoped to the current user's own incomes.
import * as z from "zod"
import { revalidatePath } from "next/cache"
import requireUser from "@/lib/auth/getCurrentUser"
import { userTimeZone } from "@/lib/auth/timezone"
import { prisma } from "@/lib/prisma"
import { decimalToNumber } from "@/lib/money"
import { invalidateUserData } from "@/lib/user-cache"
import { incomeSchema, type IncomeFormData } from "@/schemas/income"
import { parseIncomeCsv, withoutExisting } from "@/lib/income/import"

type Result = { success: true } | { success: false; error: string }

const toRow = (d: IncomeFormData) => ({
    source: d.source,
    amount: d.amount,
    received_on: d.receivedOn,
    transaction_type: d.transactionType,
    note: d.note || null,
})

export async function createIncome(input: IncomeFormData): Promise<Result> {
    const user = await requireUser()
    const parsed = incomeSchema.safeParse(input)
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message }
    }
    try {
        await prisma.incomes.create({
            data: { ...toRow(parsed.data), userId: user.id },
        })
        invalidateUserData(user.id)
        revalidatePath("/dashboard/income")
        return { success: true }
    } catch (error) {
        console.error("createIncome failed:", error)
        return { success: false, error: "Could not save the income." }
    }
}

export async function updateIncome(
    id: string,
    input: IncomeFormData
): Promise<Result> {
    const user = await requireUser()
    const parsed = incomeSchema.safeParse(input)
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message }
    }
    if (!z.uuid().safeParse(id).success) {
        return { success: false, error: "Income not found." }
    }
    try {
        // userId in the filter: can't touch someone else's row
        const { count } = await prisma.incomes.updateMany({
            where: { id, userId: user.id },
            data: { ...toRow(parsed.data), updated_at: new Date() },
        })
        if (count === 0) return { success: false, error: "Income not found." }
        invalidateUserData(user.id)
        revalidatePath("/dashboard/income")
        return { success: true }
    } catch (error) {
        console.error("updateIncome failed:", error)
        return { success: false, error: "Could not save the income." }
    }
}

export async function deleteIncome(id: string): Promise<Result> {
    const user = await requireUser()
    if (!z.uuid().safeParse(id).success) {
        return { success: false, error: "Income not found." }
    }
    try {
        const { count } = await prisma.incomes.deleteMany({
            where: { id, userId: user.id },
        })
        if (count === 0) return { success: false, error: "Income not found." }
        invalidateUserData(user.id)
        revalidatePath("/dashboard/income")
        return { success: true }
    } catch (error) {
        console.error("deleteIncome failed:", error)
        return { success: false, error: "Could not delete the income." }
    }
}

/** Import incomes from a CSV (see lib/income/import.ts). All or nothing. */
export async function importIncomeCsv(
    csv: string
): Promise<
    | { success: true; added: number; skipped: number }
    | { success: false; error: string }
> {
    const user = await requireUser()
    const zone = userTimeZone(user)
    const parsed = parseIncomeCsv(csv, zone)
    if ("error" in parsed) return { success: false, error: parsed.error }
    try {
        // the file's date span, padded a day each side for timezone edges
        const times = parsed.rows.map((r) => r.receivedOn.getTime())
        const DAY = 86_400_000
        const existing = await prisma.incomes.findMany({
            where: {
                userId: user.id,
                received_on: {
                    gte: new Date(Math.min(...times) - DAY),
                    lt: new Date(Math.max(...times) + 2 * DAY),
                },
            },
            select: { received_on: true, source: true, amount: true },
        })
        const fresh = withoutExisting(
            parsed.rows,
            existing.map((e) => ({
                receivedOn: e.received_on,
                source: e.source,
                amount: decimalToNumber(e.amount),
            })),
            zone
        )
        if (fresh.length > 0) {
            await prisma.incomes.createMany({
                data: fresh.map((r) => ({ ...toRow(r), userId: user.id })),
            })
            invalidateUserData(user.id)
            revalidatePath("/dashboard/income")
        }
        return {
            success: true,
            added: fresh.length,
            skipped: parsed.rows.length - fresh.length,
        }
    } catch (error) {
        console.error("importIncomeCsv failed:", error)
        return { success: false, error: "Import failed; nothing was changed." }
    }
}
