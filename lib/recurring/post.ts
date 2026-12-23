// Turns due recurring rules into real Expenses. Run daily for every user by
// GET /api/cron/recurring, and right away when a rule is created/resumed
// (so one starting today doesn't wait for the cron). Idempotent.
import { prisma } from "@/lib/prisma"
import { invalidateUserData } from "@/lib/user-cache"
import { MAX_CATCH_UP, nextRunIndex, occurrence } from "./schedule"

export async function postDueRecurring(userId: string, timeZone: string) {
    const rules = await prisma.recurringExpenses.findMany({
        where: { userId, isActive: true },
    })
    const now = new Date()
    let posted = false

    for (const r of rules) {
        const upTo = Math.min(
            nextRunIndex(r.start_date, r.runs, r.frequency, timeZone, now),
            r.runs + MAX_CATCH_UP
        )
        if (upTo === r.runs) continue

        await prisma.$transaction(async (tx) => {
            // claim these runs; a concurrent request that got here first
            // changed `runs`, so this matches nothing and posts nothing
            const { count } = await tx.recurringExpenses.updateMany({
                where: { id: r.id, runs: r.runs },
                data: { runs: upTo },
            })
            if (count === 0) return
            await tx.expenses.createMany({
                data: Array.from({ length: upTo - r.runs }, (_, i) => ({
                    title: r.title,
                    amount: r.amount,
                    description: r.description,
                    transaction_type: r.transaction_type,
                    categoryId: r.categoryId,
                    userId,
                    expense_date: occurrence(
                        r.start_date,
                        r.runs + i,
                        r.frequency,
                        timeZone
                    ),
                })),
            })
            posted = true
        })
    }
    // called from Server Actions and the cron Route Handler; both allow it
    if (posted) invalidateUserData(userId)
}
