"use server"
// Ban / unban, export and delete another user's account (super admins only;
// rules in lib/admin/permissions). Every action is audit-logged.
import * as z from "zod"
import { clerkClient } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { authorizeRole } from "@/lib/auth/require-role"
import { canDeleteAccount, canEditCredentials } from "@/lib/admin/permissions"
import { getTargetUser } from "@/lib/admin/targets"
import { clerkErrorMessage } from "@/lib/clerk/errors"
import { writeAuditLogs, type AuditEntry } from "@/lib/audit/log"
import { deleteUserData, exportUserData } from "@/lib/user/data"
import { DELETE_CONFIRMATION } from "@/schemas/user"

type Result<T = object> =
    | ({ success: true } & T)
    | { success: false; error: string }

type Gate =
    | { error: string }
    | {
          actor: { id: string }
          target: NonNullable<Awaited<ReturnType<typeof getTargetUser>>>
      }

async function authorize(
    userId: string,
    allowed: typeof canEditCredentials
): Promise<Gate> {
    const actor = await authorizeRole("SUPER_ADMIN")
    if (!z.uuid().safeParse(userId).success) {
        return { error: "Invalid request." } as const
    }
    const target = await getTargetUser(userId)
    if (!target) return { error: "User not found." } as const
    if (!allowed(actor, target)) {
        return { error: "You can't do this to this account." } as const
    }
    return { actor, target } as const
}

// for actions that already happened elsewhere (Clerk, a download): a failed
// log must not report the action itself as failed
function audit(actorId: string, entry: AuditEntry) {
    return prisma
        .$transaction((tx) => writeAuditLogs(tx, actorId, [entry]))
        .catch((e) => console.error(`${entry.action} audit failed:`, e))
}

/** Ban (can't sign in; sessions revoked by Clerk) or unban a user. */
export async function setUserBanned(
    userId: string,
    banned: boolean
): Promise<Result> {
    const gate = await authorize(userId, canEditCredentials)
    if ("error" in gate) return { success: false, error: gate.error }
    const { actor, target } = gate
    if (!!target.banned_at === banned) return { success: true }

    try {
        const clerk = await clerkClient()
        await (banned
            ? clerk.users.banUser(target.clerk_id)
            : clerk.users.unbanUser(target.clerk_id))
    } catch (error) {
        console.error("setUserBanned (Clerk) failed:", error)
        return {
            success: false,
            error: clerkErrorMessage(error, "Could not update ban."),
        }
    }

    await prisma.users.update({
        where: { id: target.id },
        data: { banned_at: banned ? new Date() : null, updated_at: new Date() },
    })
    await audit(actor.id, {
        action: banned ? "USER_BANNED" : "USER_UNBANNED",
        entityId: target.id,
        details: { username: target.username },
    })
    revalidatePath("/dashboard/admin")
    return { success: true }
}

/** Everything the user owns as JSON (e.g. for a data-access request). */
export async function exportUserDataAsAdmin(
    userId: string
): Promise<Result<{ json: string; username: string }>> {
    const gate = await authorize(userId, canEditCredentials)
    if ("error" in gate) return { success: false, error: gate.error }
    const { actor, target } = gate

    const json = await exportUserData(target)
    await audit(actor.id, {
        action: "USER_DATA_EXPORTED",
        entityId: target.id,
        details: { username: target.username },
    })
    return { success: true, json, username: target.username }
}

/** Permanently delete a USER account and all its data. */
export async function deleteUserAsAdmin(
    userId: string,
    confirmation: string
): Promise<Result> {
    if (confirmation !== DELETE_CONFIRMATION) {
        return { success: false, error: `Type ${DELETE_CONFIRMATION} to confirm.` }
    }
    const gate = await authorize(userId, canDeleteAccount)
    if ("error" in gate) return { success: false, error: gate.error }
    const { actor, target } = gate

    try {
        await deleteUserData(target)
    } catch (error) {
        console.error("deleteUserAsAdmin failed:", error)
        return { success: false, error: "Could not delete this account." }
    }
    // the row is gone, so the snapshot is the only record of who it was
    await audit(actor.id, {
        action: "USER_DELETED",
        entityId: target.id,
        details: { username: target.username, email: target.email },
    })
    revalidatePath("/dashboard/admin")
    return { success: true }
}
