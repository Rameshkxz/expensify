"use server"
// The signed-in user's own data: full export, and account deletion.
import requireUser from "@/lib/auth/getCurrentUser"
import { deleteUserData, exportUserData } from "@/lib/user/data"
import { DELETE_CONFIRMATION } from "@/schemas/user"

/** Everything the user owns, as a JSON string (amounts as decimal strings). */
export async function exportMyData(): Promise<string> {
    return exportUserData(await requireUser())
}

/** Deletes the account and everything in it (see deleteUserData). */
export async function deleteMyAccount(
    confirmation: string
): Promise<{ success: true } | { success: false; error: string }> {
    const user = await requireUser()
    if (confirmation !== DELETE_CONFIRMATION) {
        return { success: false, error: `Type ${DELETE_CONFIRMATION} to confirm.` }
    }
    // deleting would erase the audit trail of their admin actions
    if (user.role !== "USER") {
        return {
            success: false,
            error: "Admins can't delete their account. Ask a super admin to remove your role first.",
        }
    }
    try {
        await deleteUserData(user)
    } catch (error) {
        console.error("deleteMyAccount failed:", error)
        return { success: false, error: "Could not delete your account." }
    }
    return { success: true }
}
