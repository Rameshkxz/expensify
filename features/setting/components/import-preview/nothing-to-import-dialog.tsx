"use client"
// Shown instead of the review table when the whole file is already in the
// account.
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

export function NothingToImportDialog({
    open,
    onClose,
}: {
    open: boolean
    onClose: () => void
}) {
    return (
        <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Nothing to import</DialogTitle>
                    <DialogDescription>
                        Everything in this file is already in your account, so
                        there&apos;s nothing new to add.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
