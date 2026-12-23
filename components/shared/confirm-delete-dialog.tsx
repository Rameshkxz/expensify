"use client"
// Trash icon → "Delete X?" dialog → runs a server action that returns
// { success, error }.
import { useState, useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import AppDialog from "@/components/shared/app-dialog"

type ConfirmDeleteDialogProps = {
    label: string // e.g. "income" → aria-label, title, toast
    description: string
    onConfirm: () => Promise<
        { success: true } | { success: false; error: string }
    >
}

export function ConfirmDeleteDialog({
    label,
    description,
    onConfirm,
}: ConfirmDeleteDialogProps) {
    const [open, setOpen] = useState(false)
    const [isPending, startTransition] = useTransition()

    const confirm = () =>
        startTransition(async () => {
            const result = await onConfirm()
            if (!result.success) {
                toast.error(result.error)
                return
            }
            toast.success(`Deleted ${label}.`)
            setOpen(false)
        })

    return (
        <AppDialog
            open={open}
            onOpenChange={setOpen}
            title={`Delete this ${label}?`}
            description={description}
            trigger={
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${label}`}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            }
        >
            <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                </Button>
                <Button
                    variant="destructive"
                    disabled={isPending}
                    onClick={confirm}
                >
                    {isPending ? "Deleting..." : "Delete"}
                </Button>
            </div>
        </AppDialog>
    )
}
