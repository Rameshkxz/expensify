"use client"
// Columns of the import preview table. `remove` drops rows from the import.
import { format } from "date-fns"
import { Trash2 } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Money } from "@/components/shared/currency-provider"
import { CATEGORIZED, SECTION_LABEL, type Row } from "./sections"

export function importColumns(
    remove: (ids: string[]) => void
): ColumnDef<Row>[] {
    return [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    indeterminate={
                        table.getIsSomePageRowsSelected() &&
                        !table.getIsAllPageRowsSelected()
                    }
                    onCheckedChange={(checked) =>
                        table.toggleAllPageRowsSelected(checked)
                    }
                    aria-label="Select all on this page"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(checked) => row.toggleSelected(checked)}
                    aria-label={`Select ${row.original.label}`}
                />
            ),
        },
        {
            id: "type",
            header: "Type",
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {SECTION_LABEL[row.original.section]}
                </span>
            ),
        },
        {
            id: "name",
            header: "Name",
            cell: ({ row }) => (
                <span className="block max-w-48 truncate font-medium">
                    {row.original.label}
                </span>
            ),
        },
        {
            id: "category",
            header: "Category",
            cell: ({ row }) => {
                if (!CATEGORIZED.has(row.original.section)) return "—"
                return (
                    row.original.category ?? (
                        <span className="text-muted-foreground">
                            Uncategorized
                        </span>
                    )
                )
            },
        },
        {
            id: "detail",
            header: "Details",
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {row.original.detail}
                </span>
            ),
        },
        {
            id: "date",
            header: "Date",
            cell: ({ row }) =>
                row.original.date ? (
                    <span className="whitespace-nowrap">
                        {format(new Date(row.original.date), "MMM d, yyyy")}
                    </span>
                ) : (
                    "—"
                ),
        },
        {
            id: "amount",
            header: () => <div className="text-right">Amount</div>,
            cell: ({ row }) => (
                <div className="text-right whitespace-nowrap">
                    {row.original.amount
                        ? <Money amount={Number(row.original.amount)} />
                        : "—"}
                </div>
            ),
        },
        {
            id: "remove",
            header: () => <span className="sr-only">Remove</span>,
            cell: ({ row }) => (
                <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => remove([row.original.id])}
                >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">
                        Remove {row.original.label} from import
                    </span>
                </Button>
            ),
        },
    ]
}
