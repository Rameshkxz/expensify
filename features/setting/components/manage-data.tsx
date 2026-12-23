"use client"
// Export everything as JSON, import (merge) such a file back, or delete the
// account (type DELETE to confirm).
import { useRef, useState, useTransition } from "react"
import { useClerk } from "@clerk/nextjs"
import { toast } from "sonner"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import AppDialog from "@/components/shared/app-dialog"
import { deleteMyAccount, exportMyData } from "@/actions/user/data"
import { previewImport } from "@/actions/user/import"
import type { ImportPreview } from "@/lib/user/import"
import { ImportPreviewDialog } from "./import-preview/import-preview-dialog"
import { DELETE_CONFIRMATION } from "@/schemas/user"

export default function ManageData() {
    const { signOut } = useClerk()
    const [exporting, startExport] = useTransition()
    const [deleting, startDelete] = useTransition()
    const [importing, startImport] = useTransition()
    const fileInput = useRef<HTMLInputElement>(null)
    // chosen file + its preview; the review dialog is open while this is set
    const [pending, setPending] = useState<{
        json: string
        preview: ImportPreview
        key: number
    } | null>(null)
    const [confirmation, setConfirmation] = useState("")

    const exportData = () =>
        startExport(async () => {
            const json = await exportMyData()
            const url = URL.createObjectURL(
                new Blob([json], { type: "application/json" })
            )
            const a = document.createElement("a")
            a.href = url
            a.download = `expensify-export-${new Date().toISOString().slice(0, 10)}.json`
            a.click()
            URL.revokeObjectURL(url)
        })

    const importData = (file: File) =>
        startImport(async () => {
            // matches serverActions.bodySizeLimit in next.config.ts
            if (file.size > 4 * 1024 * 1024) {
                toast.error("File is too large (max 4 MB).")
                return
            }
            const json = await file.text()
            const result = await previewImport(json)
            if (!result.success) {
                toast.error(result.error)
                return
            }
            setPending({ json, preview: result.preview, key: Date.now() })
        })

    const deleteAccount = () =>
        startDelete(async () => {
            const result = await deleteMyAccount(confirmation)
            if (!result.success) {
                toast.error(result.error)
                return
            }
            await signOut({ redirectUrl: "/" })
        })

    return (
        <Card>
            <CardHeader>
                <CardTitle>Your data</CardTitle>
                <CardDescription>
                    Download everything, import an export (you review it first), or delete your account for good.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
                <Button
                    variant="outline"
                    onClick={exportData}
                    disabled={exporting}
                >
                    {exporting ? "Preparing..." : "Export data (JSON)"}
                </Button>
                <Button
                    variant="outline"
                    onClick={() => fileInput.current?.click()}
                    disabled={importing}
                >
                    {importing ? "Reading file..." : "Import data (JSON)"}
                </Button>
                <input
                    ref={fileInput}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files?.[0]
                        e.target.value = "" // same file can be picked again
                        if (file) importData(file)
                    }}
                />
                <ImportPreviewDialog
                    key={pending?.key}
                    json={pending?.json ?? null}
                    initialPreview={pending?.preview ?? null}
                    onClose={() => setPending(null)}
                />
                <AppDialog
                    trigger={
                        <Button variant="destructive">Delete account</Button>
                    }
                    title="Delete account?"
                    description="All expenses, income, budgets, debts and categories are permanently deleted. This can't be undone."
                >
                    <div className="space-y-3">
                        <Label htmlFor="confirm-delete">
                            Type {DELETE_CONFIRMATION} to confirm
                        </Label>
                        <Input
                            id="confirm-delete"
                            autoComplete="off"
                            value={confirmation}
                            onChange={(e) => setConfirmation(e.target.value)}
                        />
                        <Button
                            variant="destructive"
                            className="w-full"
                            disabled={
                                deleting || confirmation !== DELETE_CONFIRMATION
                            }
                            onClick={deleteAccount}
                        >
                            {deleting ? "Deleting..." : "Delete my account"}
                        </Button>
                    </div>
                </AppDialog>
            </CardContent>
        </Card>
    )
}
