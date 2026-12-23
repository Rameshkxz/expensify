// Income reads for Server Components. Plain server module, NOT "use server".
// Scoped to the current user's own incomes.
import requireUser from "@/lib/auth/getCurrentUser"
import { userTimeZone } from "@/lib/auth/timezone"
import { prisma } from "@/lib/prisma"
import { decimalToNumber, sumAmounts } from "@/lib/money"
import { monthRangeOf, parseMonthParam, type DateRange } from "@/lib/dates/ranges"
import { cachedForUser } from "@/lib/user-cache"

export type IncomeView = {
    id: string
    source: string
    amount: number
    receivedOn: Date
    transactionType: "CASH" | "ONLINE"
    note: string | null
}

/**
 * A month's incomes and totals. `month` is "yyyy-MM"; anything else (or
 * nothing) means the current month in the user's timezone.
 */
export async function getIncomeMonth(month?: string) {
    const user = await requireUser()
    const zone = userTimeZone(user)
    const { year, month: m } = parseMonthParam(zone, month)
    const range = monthRangeOf(zone, year, m)
    const key = ["income-month", range.start.toISOString(), range.end.toISOString()]
    const data = await cachedForUser(user.id, key, () => loadMonth(user.id, range))
    return {
        year,
        month: m,
        ...data,
        // cache hits come back through JSON: dates are strings again
        incomes: data.incomes.map((i) => ({ ...i, receivedOn: new Date(i.receivedOn) })),
    }
}

async function loadMonth(userId: string, range: DateRange) {
    const [incomes, spent, sources] = await Promise.all([
        prisma.incomes.findMany({
            where: {
                userId,
                received_on: { gte: range.start, lt: range.end },
            },
            orderBy: { received_on: "desc" },
        }),
        prisma.expenses.aggregate({
            where: {
                userId,
                isDeleted: false,
                expense_date: { gte: range.start, lt: range.end },
            },
            _sum: { amount: true },
        }),
        // for the form's suggestions
        prisma.incomes.findMany({
            where: { userId },
            distinct: ["source"],
            select: { source: true },
            orderBy: { source: "asc" },
        }),
    ])

    const list: IncomeView[] = incomes.map((i) => ({
        id: i.id,
        source: i.source,
        amount: decimalToNumber(i.amount),
        receivedOn: i.received_on,
        transactionType: i.transaction_type,
        note: i.note,
    }))
    const totalIncome = sumAmounts(list.map((i) => i.amount))
    const totalSpent = decimalToNumber(spent._sum.amount)

    return {
        incomes: list,
        totalIncome,
        totalSpent,
        saved: sumAmounts([totalIncome, -totalSpent]),
        sources: sources.map((s) => s.source),
    }
}
