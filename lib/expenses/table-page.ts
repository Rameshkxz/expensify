// One page of the expenses table, filtered on the server from the URL
// (?period=&type=&cat=&q=&uncat=1&page=&size=). Plain server module.
import type { Prisma } from "@/lib/generated/prisma/client"
import { prisma } from "@/lib/prisma"
import { decimalToNumber } from "@/lib/money"
import { formatInZone } from "@/lib/dates/ranges"
import { parsePageSize } from "@/lib/expenses/page-size"
import { isPeriod, monthOptions, periodRange } from "@/lib/dates/table-period"
import type { Expense } from "@/types/expenseTableTypes"

export type TableQuery = {
    period: string
    type: "CASH" | "ONLINE" | null
    category: string | null // category id
    q: string
    uncategorized: boolean
    page: number // 1-based
    size: number
}

type SearchParams = Record<string, string | string[] | undefined>
const one = (v: string | string[] | undefined) =>
    typeof v === "string" ? v : undefined
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DAY_MS = 86_400_000

/** URL → query, with anything invalid falling back to the default. */
export function parseTableQuery(sp: SearchParams, timeZone: string): TableQuery {
    const period = one(sp.period) ?? ""
    const type = one(sp.type)
    const category = one(sp.cat) ?? ""
    const page = Number(one(sp.page))
    return {
        // default: this month, as the user sees it
        period: isPeriod(period) ? period : formatInZone(new Date(), timeZone, "yyyy-MM"),
        type: type === "CASH" || type === "ONLINE" ? type : null,
        category: UUID.test(category) ? category : null,
        q: (one(sp.q) ?? "").trim().slice(0, 100),
        uncategorized: one(sp.uncat) === "1",
        page: Number.isInteger(page) && page > 0 ? page : 1,
        size: parsePageSize(one(sp.size)),
    }
}

export async function getExpenseTablePage(
    userId: string,
    timeZone: string,
    query: TableQuery
) {
    const range = periodRange(query.period, timeZone)
    // every filter but category, so the breakdown still shows all categories
    const baseWhere: Prisma.ExpensesWhereInput = {
        userId,
        isDeleted: false,
        ...(range && { expense_date: { gte: range.start, lt: range.end } }),
        ...(query.type && { transaction_type: query.type }),
        ...(query.q && {
            OR: [
                { title: { contains: query.q, mode: "insensitive" } },
                { description: { contains: query.q, mode: "insensitive" } },
                { category: { name: { contains: query.q, mode: "insensitive" } } },
            ],
        }),
    }
    const where: Prisma.ExpensesWhereInput = {
        ...baseWhere,
        ...(query.uncategorized
            ? { categoryId: null }
            : query.category && { categoryId: query.category }),
    }

    const [rows, rowCount, stats, uncategorizedCount, months, byCategory, categories] = await Promise.all([
        prisma.expenses.findMany({
            where,
            include: { category: { select: { id: true, name: true } } },
            orderBy: [{ expense_date: "desc" }, { created_at: "desc" }],
            skip: (query.page - 1) * query.size,
            take: query.size,
        }),
        prisma.expenses.count({ where }),
        prisma.expenses.aggregate({
            where,
            _sum: { amount: true },
            _max: { amount: true },
            _min: { expense_date: true },
        }),
        prisma.expenses.count({
            where: { userId, isDeleted: false, categoryId: null },
        }),
        // months that have expenses, in the user's timezone (for the picker)
        prisma.$queryRaw<{ key: string }[]>`
            SELECT DISTINCT to_char(expense_date AT TIME ZONE 'UTC' AT TIME ZONE ${timeZone}, 'YYYY-MM') AS key
            FROM "Expenses"
            WHERE "userId" = ${userId}::uuid AND "isDeleted" = false`,
        prisma.expenses.groupBy({
            by: ["categoryId"],
            where: baseWhere,
            _sum: { amount: true },
        }),
        prisma.categories.findMany({
            where: { userId },
            select: { id: true, name: true, color: true },
        }),
    ])

    const total = decimalToNumber(stats._sum.amount)
    // days covered so far: the period (capped at today) or, for all time,
    // since the first matching expense
    const now = new Date()
    const start = range?.start ?? stats._min.expense_date
    const end = range && range.end < now ? range.end : now
    const days = start ? Math.max(1, Math.ceil((+end - +start) / DAY_MS)) : 1

    const catById = new Map(categories.map((c) => [c.id, c]))
    const breakdown = byCategory
        .map((g) => {
            const cat = g.categoryId ? catById.get(g.categoryId) : undefined
            return {
                categoryId: g.categoryId,
                name: cat?.name ?? "Uncategorized",
                color: cat?.color ?? null,
                total: decimalToNumber(g._sum.amount),
            }
        })
        .filter((c) => c.total > 0)
        .sort((a, b) => b.total - a.total)

    return {
        rows: rows.map((e): Expense => ({ ...e, amount: decimalToNumber(e.amount) })),
        rowCount,
        total,
        summary: {
            dailyAverage: total / days,
            largest: decimalToNumber(stats._max.amount),
            breakdown,
        },
        uncategorizedCount,
        months: monthOptions(
            months.map((m) => m.key),
            formatInZone(new Date(), timeZone, "yyyy-MM")
        ),
    }
}

export type ExpenseTablePage = Awaited<ReturnType<typeof getExpenseTablePage>>
