// App-wide usage numbers for the admin panel (ADMIN and above).
// Counts only — never amounts or anything about a single user's money.
import { subDays } from "date-fns"
import { prisma } from "@/lib/prisma"
import { authorizeRole } from "@/lib/auth/require-role"

export type AdminStats = {
    totalUsers: number
    newUsers30d: number
    activeUsers30d: number
    expenses30d: number
    bannedUsers: number
}

export async function getAdminStats(): Promise<AdminStats> {
    await authorizeRole("ADMIN")
    const since = subDays(new Date(), 30)

    const [totalUsers, newUsers30d, active, expenses30d, bannedUsers] =
        await Promise.all([
            prisma.users.count(),
            prisma.users.count({ where: { created_at: { gte: since } } }),
            // "active" = logged at least one expense in the window
            prisma.expenses.groupBy({
                by: ["userId"],
                where: { created_at: { gte: since } },
            }),
            prisma.expenses.count({ where: { created_at: { gte: since } } }),
            prisma.users.count({ where: { banned_at: { not: null } } }),
        ])

    return {
        totalUsers,
        newUsers30d,
        activeUsers30d: active.length,
        expenses30d,
        bannedUsers,
    }
}
