// Read side of AuditLogs for the admin panel (super admins only: entries
// carry emails and other account details).
import { prisma } from "@/lib/prisma"
import { authorizeRole } from "@/lib/auth/require-role"
import type { AuditAction } from "@/lib/generated/prisma/enums"

export type AuditRow = {
    id: string
    action: AuditAction
    created_at: Date
    actor: string
    // username of the affected user, when the entity is (or was) a user
    target: string | null
    details: string | null
}

// users acting on their own expenses: the snapshot is their private data
const PRIVATE_ACTIONS: AuditAction[] = ["EXPENSE_RESTORED", "EXPENSE_PURGED"]

// ponytail: latest 500 only, filtered in the browser; add cursor pagination
// once older entries are needed from the UI.
export async function getAuditLogs(): Promise<AuditRow[]> {
    await authorizeRole("SUPER_ADMIN")

    const logs = await prisma.auditLogs.findMany({
        orderBy: { created_at: "desc" },
        take: 500,
        include: { actor: { select: { username: true } } },
    })
    // entityId is a user id for admin actions; look up the ones still around
    const users = await prisma.users.findMany({
        where: { id: { in: [...new Set(logs.map((l) => l.entityId))] } },
        select: { id: true, username: true },
    })
    const usernames = new Map(users.map((u) => [u.id, u.username]))

    return logs.map((l) => {
        const details = l.details as Record<string, unknown> | null
        const isPrivate = PRIVATE_ACTIONS.includes(l.action)
        return {
            id: l.id,
            action: l.action,
            created_at: l.created_at,
            actor: l.actor.username,
            target:
                usernames.get(l.entityId) ??
                (typeof details?.username === "string"
                    ? `${details.username} (deleted)`
                    : null),
            details: isPrivate || !details ? null : formatDetails(details),
        }
    })
}

// { from: "USER", to: "ADMIN" } -> "USER → ADMIN"; otherwise key: value pairs
function formatDetails(d: Record<string, unknown>): string | null {
    if ("from" in d && "to" in d) return `${d.from ?? "—"} → ${d.to ?? "—"}`
    const parts = Object.entries(d)
        .filter(([k]) => k !== "username")
        .map(([k, v]) => `${k}: ${v ?? "—"}`)
    return parts.length ? parts.join(", ") : null
}
