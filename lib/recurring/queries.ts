// Recurring-rule reads for Server Components. Plain server module, NOT
// "use server". Scoped to the current user.
import requireUser from "@/lib/auth/getCurrentUser"
import { userTimeZone } from "@/lib/auth/timezone"
import { prisma } from "@/lib/prisma"
import { decimalToNumber } from "@/lib/money"
import { nextRunIndex, occurrence } from "@/lib/recurring/schedule"

export type RecurringView = {
    id: string
    title: string
    amount: number
    description: string
    categoryId: string | null
    categoryName: string | null
    transactionType: "CASH" | "ONLINE"
    frequency: "WEEKLY" | "MONTHLY"
    startDate: Date
    nextRun: Date
    isActive: boolean
}

export async function getRecurring(): Promise<RecurringView[]> {
    const user = await requireUser()
    const zone = userTimeZone(user)
    const rules = await prisma.recurringExpenses.findMany({
        where: { userId: user.id },
        include: { category: { select: { name: true } } },
        orderBy: [{ isActive: "desc" }, { created_at: "asc" }],
    })
    return rules.map((r) => ({
        id: r.id,
        title: r.title,
        amount: decimalToNumber(r.amount),
        description: r.description,
        categoryId: r.categoryId,
        categoryName: r.category?.name ?? null,
        transactionType: r.transaction_type,
        frequency: r.frequency,
        startDate: r.start_date,
        // a paused rule skips what it missed when resumed (see setRecurringActive)
        nextRun: occurrence(
            r.start_date,
            r.isActive
                ? r.runs
                : nextRunIndex(r.start_date, r.runs, r.frequency, zone),
            r.frequency,
            zone
        ),
        isActive: r.isActive,
    }))
}
