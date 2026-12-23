"use client"
// Ban / unban, export data, and delete account for one user.
import { useState, useTransition } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    deleteUserAsAdmin,
    exportUserDataAsAdmin,
    setUserBanned,
} from "@/actions/admin/account"
import { DELETE_CONFIRMATION } from "@/schemas/user"

type AccountFormProps = {
    userId: string
    banned: boolean
    canDelete: boolean
    onDone: () => void
}

export function AccountForm({
    userId,
    banned,
    canDelete,
    onDone,
}: AccountFormProps) {
    const [isPending, startTransition] = useTransition()
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [confirmation, setConfirmation] = useState("")

    const toggleBan = () =>
        startTransition(async () => {
            const result = await setUserBanned(userId, !banned)
            if (!result.success) return void toast.error(result.error)
            toast.success(banned ? "User unbanned." : "User banned and signed out.")
            onDone()
        })

    const exportData = () =>
        startTransition(async () => {
            const result = await exportUserDataAsAdmin(userId)
            if (!result.success) return void toast.error(result.error)
            const url = URL.createObjectURL(
                new Blob([result.json], { type: "application/json" })
            )
            const a = document.createElement("a")
            a.href = url
            a.download = `expensify-${result.username}-${new Date().toISOString().slice(0, 10)}.json`
            a.click()
            URL.revokeObjectURL(url)
        })

    const deleteAccount = () =>
        startTransition(async () => {
            const result = await deleteUserAsAdmin(userId, confirmation)
            if (!result.success) return void toast.error(result.error)
            toast.success("Account deleted.")
            onDone()
        })

    return (
        <div className="space-y-2">
            <Label>Account</Label>
            <div className="flex flex-wrap gap-2">
                <Button
                    variant={banned ? "outline" : "destructive"}
                    onClick={toggleBan}
                    disabled={isPending}
                >
                    {banned ? "Unban" : "Ban"}
                </Button>
                <Button
                    variant="outline"
                    onClick={exportData}
                    disabled={isPending}
                >
                    Export data (JSON)
                </Button>
                {canDelete && !confirmDelete && (
                    <Button
                        variant="destructive"
                        onClick={() => setConfirmDelete(true)}
                        disabled={isPending}
                    >
                        Delete account
                    </Button>
                )}
            </div>
            <p className="text-xs text-muted-foreground">
                {banned
                    ? "Banned: can't sign in. Their data is kept."
                    : "Banning signs them out everywhere and blocks sign-in. Their data is kept."}
            </p>
            {canDelete && confirmDelete && (
                <div className="space-y-2 rounded-md border border-destructive/40 p-3">
                    <Label htmlFor="admin-confirm-delete">
                        All their expenses, income, budgets, debts and
                        categories are permanently deleted. Type{" "}
                        {DELETE_CONFIRMATION} to confirm.
                    </Label>
                    <Input
                        id="admin-confirm-delete"
                        autoComplete="off"
                        value={confirmation}
                        onChange={(e) => setConfirmation(e.target.value)}
                        disabled={isPending}
                    />
                    <div className="flex gap-2">
                        <Button
                            variant="destructive"
                            onClick={deleteAccount}
                            disabled={
                                isPending ||
                                confirmation !== DELETE_CONFIRMATION
                            }
                        >
                            {isPending ? "Deleting..." : "Delete permanently"}
                        </Button>
                        <Button
                            variant="ghost"
                            onClick={() => setConfirmDelete(false)}
                            disabled={isPending}
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}
