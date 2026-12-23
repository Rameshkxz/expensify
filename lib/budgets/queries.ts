// Budget reads for Server Components. Plain server module, NOT "use server".
// "spent" is summed from Expenses here; expenses never know about budgets.
import requireUser from "@/lib/auth/getCurrentUser"
import { userTimeZone } from "@/lib/auth/timezone"
import { prisma } from "@/lib/prisma"
import { decimalToNumber, sumAmounts } from "@/lib/money"
import { monthRangeOf, parseMonthParam } from "@/lib/dates/ranges"
import { budgetStatus } from "@/lib/budgets/status"

export type BudgetLine = {
    id: string
    categoryId: string | null
    name: string
    amount: number
    spent: number
}

/** Every budget with what was spent against it in the month ("yyyy-MM"). */
export async function getBudgetMonth(month?: string) {
    const user = await requireUser()
    const zone = userTimeZone(user)
    const { year, month: m } = parseMonthParam(zone, month)
    const range = monthRangeOf(zone, year, m)

    const [budgets, spentByCategory, categories] = await Promise.all([
        prisma.budgets.findMany({
            where: { userId: user.id },
            include: { category: { select: { name: true } } },
        }),
        prisma.expenses.groupBy({
            by: ["categoryId"],
            where: {
                userId: user.id,
                isDeleted: false,
                expense_date: { gte: range.start, lt: range.end },
            },
            _sum: { amount: true },
        }),
        prisma.categories.findMany({
            where: { userId: user.id },
            select: { id: true, name: true },
            orderBy: { name: "asc" },
        }),
    ])

    const spentOf = new Map(
        spentByCategory.map((row) => [
            row.categoryId,
            decimalToNumber(row._sum.amount),
        ])
    )
    const totalSpent = sumAmounts(spentOf.values())

    const lines: BudgetLine[] = budgets.map((b) => ({
        id: b.id,
        categoryId: b.categoryId,
        name: b.category?.name ?? "Overall",
        amount: decimalToNumber(b.amount),
        // overall budget counts everything, uncategorized included
        spent: b.categoryId ? (spentOf.get(b.categoryId) ?? 0) : totalSpent,
    }))

    return {
        year,
        month: m,
        overall: lines.find((l) => l.categoryId === null) ?? null,
        categoryBudgets: lines
            .filter((l) => l.categoryId !== null)
            .sort((a, b) => a.name.localeCompare(b.name)),
        totalSpent,
        categories,
    }
}

export type BudgetAlert = BudgetLine & { level: "warn" | "over" }

/** This month's budgets at or past the warn threshold, for the navbar bell. */
export async function getBudgetAlerts(): Promise<BudgetAlert[]> {
    const { overall, categoryBudgets } = await getBudgetMonth()
    return [overall, ...categoryBudgets].flatMap((b) => {
        if (!b) return []
        const { level } = budgetStatus(b.spent, b.amount)
        return level === "ok" ? [] : [{ ...b, level }]
    })
}
