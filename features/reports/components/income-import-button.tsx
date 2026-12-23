"use client"
// Import incomes from a CSV: Date, Source, Received via, Amount, Note.
import { useRef, useTransition } from "react"
import { Upload } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { importIncomeCsv } from "@/actions/income"

export function IncomeImportButton() {
    const [importing, startImport] = useTransition()
    const fileInput = useRef<HTMLInputElement>(null)

    const importFile = (file: File) =>
        startImport(async () => {
            // matches serverActions.bodySizeLimit in next.config.ts
            if (file.size > 4 * 1024 * 1024) {
                toast.error("File is too large (max 4 MB).")
                return
            }
            const result = await importIncomeCsv(await file.text())
            if (!result.success) {
                toast.error(result.error)
                return
            }
            const { added, skipped } = result
            const already = skipped ? `, skipped ${skipped} already there` : ""
            if (added === 0) toast.info(`Nothing new to import${already}.`)
            else toast.success(`Imported ${added} income${added === 1 ? "" : "s"}${already}.`)
        })

    return (
        <>
            <Button
                size="sm"
                variant="outline"
                disabled={importing}
                onClick={() => fileInput.current?.click()}
                title="CSV with Date, Source, Received via, Amount, Note columns"
            >
                <Upload className="mr-1 h-4 w-4" />
                {importing ? "Importing..." : "Import income (CSV)"}
            </Button>
            <input
                ref={fileInput}
                type="file"
                accept="text/csv,.csv"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0]
                    e.target.value = "" // same file can be picked again
                    if (file) importFile(file)
                }}
            />
        </>
    )
}
