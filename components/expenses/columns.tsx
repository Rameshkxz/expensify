"use client"
import { Money } from "@/components/shared/currency-provider"

import { ColumnDef } from "@tanstack/react-table"
import { Expense } from "@/types/expenseTableTypes"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { ExpenseRowMenu } from "./expense-row-menu"

const TYPE_STYLES = {
    CASH: {
        label: "Cash",
        badge: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
        dot: "bg-amber-500",
    },
    ONLINE: {
        label: "Online",
        badge: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200",
        dot: "bg-sky-500",
    },
}

export const columns: ColumnDef<Expense>[] = [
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
                aria-label={`Select ${row.original.title}`}
            />
        ),
    },
    {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => (
            <p className="max-w-72 truncate font-medium">{row.original.title}</p>
        ),
    },

    {
        id: "category",
        accessorFn: (row) => row.category?.name ?? "Uncategorized",
        header: "Category",
        // filter value `true` = only uncategorized (matched by id, not name)
        filterFn: (row, _columnId, onlyUncategorized) =>
            !onlyUncategorized || !row.original.category,
        cell: ({ row }) => {
            const categoryName = row.original.category?.name
            return categoryName ?? "Uncategorized"
        },
    },

    {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => {
            const amount = row.getValue("amount") as number

            return (
                <div className="font-medium"><Money amount={amount} /></div>
            )
        },
    },

    {
        accessorKey: "transaction_type",
        header: "Type",
        cell: ({ row }) => {
            const type = TYPE_STYLES[row.original.transaction_type]
            return (
                <Badge
                    variant="outline"
                    className={cn("gap-1.5 rounded-md", type.badge)}
                >
                    <span className={cn("size-1.5 rounded-full", type.dot)} />
                    {type.label}
                </Badge>
            )
        },
    },

    {
        accessorKey: "expense_date",
        header: "Date",
        cell: ({ row }) =>
            format(new Date(row.original.expense_date), "MMM d, yyyy"),
    },
    {
        accessorKey: "actions",
        header: "Actions",
        cell: ({ row }) => (
            <div className="flex items-center">
                <ExpenseRowMenu expense={row.original} inline />
            </div>
        ),
    },
]
