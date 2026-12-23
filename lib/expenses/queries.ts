// Expense reads for Server Components. Plain server module, NOT "use server":
// reads must not be client-callable endpoints. Always the current user's own.
import * as z from "zod"
import requireUser from "@/lib/auth/getCurrentUser"
import { prisma } from "@/lib/prisma"
import { decimalToNumber } from "@/lib/money"
import { cachedForUser } from "@/lib/user-cache"
import { Expense } from "@/types/expenseTableTypes"

/** One of the current user's expenses (not deleted), or null. */
export async function getExpense(id: string) {
    if (!z.uuid().safeParse(id).success) return null
    const user = await requireUser()
    const expense = await prisma.expenses.findFirst({
        where: { id, userId: user.id, isDeleted: false },
        include: { category: { select: { id: true, name: true } } },
    })
    return expense
        ? { ...expense, amount: decimalToNumber(expense.amount) }
        : null
}

/**
 * Several of the current user's expenses (not deleted), oldest first, for
 * bulk receipts. Unknown / foreign / invalid ids are silently left out.
 */
export async function getExpensesByIds(ids: string[]) {
    const valid = ids.filter((id) => z.uuid().safeParse(id).success)
    if (valid.length === 0) return []
    const user = await requireUser()
    const expenses = await prisma.expenses.findMany({
        where: { id: { in: valid }, userId: user.id, isDeleted: false },
        include: { category: { select: { id: true, name: true } } },
        orderBy: [{ expense_date: "asc" }, { created_at: "asc" }],
    })
    return expenses.map((e) => ({ ...e, amount: decimalToNumber(e.amount) }))
}

/** Latest expenses for the dashboard card. */
export async function getRecentExpenses(limit = 6): Promise<Expense[]> {
    const user = await requireUser()
    const expenses = await cachedForUser(user.id, ["recent", String(limit)], async () => {
        const rows = await prisma.expenses.findMany({
            include: { category: { select: { id: true, name: true } } },
            where: { isDeleted: false, userId: user.id },
            orderBy: [{ expense_date: "desc" }, { created_at: "desc" }],
            take: limit,
        })
        return rows.map((e) => ({ ...e, amount: decimalToNumber(e.amount) }))
    })
    // cache hits come back through JSON: dates are strings again
    return expenses.map((e) => ({
        ...e,
        expense_date: new Date(e.expense_date),
        created_at: new Date(e.created_at),
        updated_at: e.updated_at && new Date(e.updated_at),
    }))
}

export type DeletedExpense = {
    id: string
    title: string
    amount: number
    expense_date: Date
    category: string | null
    // soft delete sets updated_at, and deleted rows can't be edited, so
    // this is the deletion time.
    // ponytail: add a real deleted_at column when auto-purge (retention) lands
    deleted_at: Date | null
}

/** The current user's deleted expenses, most recently deleted first. */
export async function getDeletedExpenses(): Promise<DeletedExpense[]> {
    const user = await requireUser()
    const rows = await prisma.expenses.findMany({
        where: { userId: user.id, isDeleted: true },
        include: { category: { select: { name: true } } },
        orderBy: [{ updated_at: "desc" }, { expense_date: "desc" }],
    })
    return rows.map((e) => ({
        id: e.id,
        title: e.title,
        amount: decimalToNumber(e.amount),
        expense_date: e.expense_date,
        category: e.category?.name ?? null,
        deleted_at: e.updated_at,
    }))
}
