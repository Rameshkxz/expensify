"use client"
// Review an import before saving. Built for thousands of rows: type tabs with
// counts, search, 50 rows per page, select + "Remove selected" / "Remove all
// shown". Removals are applied in the browser (applyRemovals) and sent as an
// exclude list on "Import now"; the server re-plans from the file itself.
import { useTransition } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { importMyData } from "@/actions/user/import"
import { describeImport, type ImportPreview } from "@/lib/user/import"
import pluralize from "@/lib/helpers/pluralize"
import type { Filter } from "./sections"
import { useImportReview } from "./use-import-review"
import { ReviewTable } from "./review-table"
import { NothingToImportDialog } from "./nothing-to-import-dialog"

type ImportPreviewDialogProps = {
    // the chosen file's text; null = closed
    json: string | null
    initialPreview: ImportPreview | null
    onClose: () => void
}

// parent remounts this dialog (key) per file, so no reset logic needed
export function ImportPreviewDialog({
    json,
    initialPreview,
    onClose,
}: ImportPreviewDialogProps) {
    const review = useImportReview(initialPreview)
    const [importing, startImport] = useTransition()
    const { preview, allRows, shown, removed, tabs, selectedIds, narrowed } =
        review

    if (tabs.length === 0) {
        return <NothingToImportDialog open={json !== null} onClose={onClose} />
    }

    function importNow() {
        if (!json) return
        startImport(async () => {
            const result = await importMyData(json, [...removed])
            if (!result.success) {
                toast.error(result.error)
                return
            }
            toast.success(describeImport(result.summary))
            onClose()
        })
    }

    return (
        <Dialog
            open={json !== null}
            onOpenChange={(open) => !open && !importing && onClose()}
        >
            <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col sm:max-w-5xl">
                <DialogHeader>
                    <DialogTitle>Review import</DialogTitle>
                    <DialogDescription>
                        These will be added to your account. Remove anything
                        you don&apos;t want; rows already in your account are
                        skipped and not listed.
                    </DialogDescription>
                </DialogHeader>

                <Tabs
                    value={review.filter}
                    onValueChange={(value) =>
                        review.changeView({ filter: value as Filter })
                    }
                >
                    <TabsList className="h-auto flex-wrap justify-start">
                        <TabsTrigger value="all">
                            All
                            <Count n={allRows.length} />
                        </TabsTrigger>
                        {tabs.map(({ key, plural }) => (
                            <TabsTrigger key={key} value={key}>
                                {plural}
                                <Count n={preview?.[key].length ?? 0} />
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>

                <div className="flex flex-wrap items-center gap-2">
                    <Input
                        value={review.query}
                        onChange={(e) =>
                            review.changeView({ query: e.target.value })
                        }
                        placeholder="Search name, category or details..."
                        aria-label="Search import rows"
                        className="max-w-xs"
                    />
                    {selectedIds.length > 0 && (
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => review.remove(selectedIds)}
                        >
                            Remove selected ({selectedIds.length})
                        </Button>
                    )}
                    {narrowed && shown.length > 0 && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => review.remove(shown.map((r) => r.id))}
                        >
                            Remove all shown ({shown.length})
                        </Button>
                    )}
                </div>

                <ReviewTable
                    table={review.table}
                    emptyMessage={narrowed ? "No matches." : "Nothing to import."}
                />

                <DialogFooter className="items-center sm:justify-between">
                    <p className="text-muted-foreground">
                        {pluralize(allRows.length, "item")} to import
                        {removed.size > 0 && (
                            <>
                                {" "}
                                · {removed.size} removed ·{" "}
                                <button
                                    type="button"
                                    className="underline underline-offset-2 hover:text-foreground"
                                    onClick={review.undoAll}
                                    disabled={importing}
                                >
                                    Undo all
                                </button>
                            </>
                        )}
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={onClose}
                            disabled={importing}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={importNow}
                            disabled={importing || allRows.length === 0}
                        >
                            {importing ? "Importing..." : "Import now"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function Count({ n }: { n: number }) {
    return (
        <span className="ml-1.5 text-muted-foreground">
            {n.toLocaleString()}
        </span>
    )
}
