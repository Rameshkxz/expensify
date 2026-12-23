// Export / delete everything one user owns. Server-side only; callers
// authorize first (the user themselves, or a super admin).
import { clerkClient } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

type Owner = {
    id: string
    clerk_id: string
    username: string
    email: string | null
    timezone: string | null
}

/** Everything the user owns, as a JSON string (amounts as decimal strings). */
export async function exportUserData(user: Owner): Promise<string> {
    const mine = { where: { userId: user.id } }
    const [categories, expenses, incomes, budgets, recurring, debts] =
        await Promise.all([
            prisma.categories.findMany(mine),
            prisma.expenses.findMany(mine),
            prisma.incomes.findMany(mine),
            prisma.budgets.findMany(mine),
            prisma.recurringExpenses.findMany(mine),
            prisma.debts.findMany({ ...mine, include: { payments: true } }),
        ])
    return JSON.stringify(
        {
            exportedAt: new Date(),
            user: {
                username: user.username,
                email: user.email,
                timezone: user.timezone,
            },
            categories,
            expenses,
            incomes,
            budgets,
            recurring,
            debts,
        },
        null,
        2
    )
}

/**
 * Deletes every row the user owns, then their Clerk login. DB first: if
 * Clerk fails, signing in again just starts a fresh, empty account.
 * Throws if the DB part fails (nothing is deleted then).
 */
export async function deleteUserData(user: Owner) {
    const mine = { where: { userId: user.id } }
    await prisma.$transaction([
        prisma.debts.deleteMany(mine), // payments cascade
        prisma.recurringExpenses.deleteMany(mine),
        prisma.budgets.deleteMany(mine),
        prisma.expenses.deleteMany(mine),
        prisma.incomes.deleteMany(mine),
        prisma.categories.deleteMany(mine),
        prisma.auditLogs.deleteMany({ where: { actorId: user.id } }),
        prisma.users.delete({ where: { id: user.id } }),
    ])
    try {
        const clerk = await clerkClient()
        await clerk.users.deleteUser(user.clerk_id)
    } catch (error) {
        console.error("deleteUserData: Clerk user not deleted:", error)
    }
}
