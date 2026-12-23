"use server"
// Budgets: standing monthly limits, overall and per category. Writes only;
// reads are in lib/budgets/queries.ts. Opt-in —
// expenses never know about budgets; "spent" is summed from Expenses here.
import * as z from "zod"
import { revalidatePath } from "next/cache"
import requireUser from "@/lib/auth/getCurrentUser"
import { prisma } from "@/lib/prisma"
import { budgetSchema, type BudgetFormData } from "@/schemas/budget"

type Result = { success: true } | { success: false; error: string }

/** Create or change a budget; one per category, one overall. */
export async function setBudget(input: BudgetFormData): Promise<Result> {
    const user = await requireUser()
    const parsed = budgetSchema.safeParse(input)
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message }
    }
    const { categoryId, amount } = parsed.data

    try {
        if (categoryId) {
            const owned = await prisma.categories.findFirst({
                where: { id: categoryId, userId: user.id },
                select: { id: true },
            })
            if (!owned) return { success: false, error: "Invalid category." }
        }

        // ponytail: find-then-write; two simultaneous "overall" saves could
        // both insert (NULLs aren't unique). Add a partial unique index if seen.
        const existing = await prisma.budgets.findFirst({
            where: { userId: user.id, categoryId },
            select: { id: true },
        })
        if (existing) {
            await prisma.budgets.update({
                where: { id: existing.id },
                data: { amount, updated_at: new Date() },
            })
        } else {
            await prisma.budgets.create({
                data: { userId: user.id, categoryId, amount },
            })
        }
        revalidatePath("/dashboard", "layout") // navbar alerts too
        return { success: true }
    } catch (error) {
        console.error("setBudget failed:", error)
        return { success: false, error: "Could not save the budget." }
    }
}

export async function deleteBudget(id: string): Promise<Result> {
    const user = await requireUser()
    if (!z.uuid().safeParse(id).success) {
        return { success: false, error: "Budget not found." }
    }
    try {
        const { count } = await prisma.budgets.deleteMany({
            where: { id, userId: user.id },
        })
        if (count === 0) return { success: false, error: "Budget not found." }
        revalidatePath("/dashboard", "layout") // navbar alerts too
        return { success: true }
    } catch (error) {
        console.error("deleteBudget failed:", error)
        return { success: false, error: "Could not delete the budget." }
    }
}
