"use client"
// Large-screen view of the expenses table (md and up). Phones get
// ExpenseCardList, which reads the same TanStack table.
import type { ReactNode } from "react"
import {
    type Cell,
    flexRender,
    type Table as TanStackTable,
} from "@tanstack/react-table"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { Expense } from "@/types/expenseTableTypes"

type ExpenseTableProps = {
    table: TanStackTable<Expense>
    // set while bulk-editing categories; replaces the category text
    renderCategoryEditor: ((expense: Expense) => ReactNode) | null
    isChanged: (expense: Expense) => boolean
    emptyMessage: string
}

// lines between columns; the checkbox and menu columns stay narrow
const cellClass = (columnId: string) =>
    cn(
        "border-r border-b px-3 py-1 last:border-r-0",
        columnId === "select" && "w-10 border-r-0 pl-4",
        columnId === "actions" && "w-32"
    )

export function ExpenseTable({
    table,
    renderCategoryEditor,
    isChanged,
    emptyMessage,
}: ExpenseTableProps) {
    const rows = table.getRowModel().rows
    const columnCount = table.getVisibleLeafColumns().length

    function renderCell(cell: Cell<Expense, unknown>) {
        if (renderCategoryEditor && cell.column.id === "category") {
            return renderCategoryEditor(cell.row.original)
        }
        return flexRender(cell.column.columnDef.cell, cell.getContext())
    }

    return (
        // the container scrolls when its parent limits the height
        // border-separate: collapsed borders scroll away from a sticky header
        <Table
            containerClassName="min-h-0 flex-1 overflow-y-auto"
            className="border-separate border-spacing-0 text-sm"
        >
            <TableHeader className="sticky top-0 z-10 [&_th]:bg-background">
                {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                            <TableHead
                                key={header.id}
                                className={cellClass(header.column.id)}
                            >
                                {header.isPlaceholder
                                    ? null
                                    : flexRender(
                                          header.column.columnDef.header,
                                          header.getContext()
                                      )}
                            </TableHead>
                        ))}
                    </TableRow>
                ))}
            </TableHeader>
            <TableBody>
                {rows.length ? (
                    rows.map((row) => (
                        <TableRow
                            key={row.id}
                            data-state={
                                row.getIsSelected() ? "selected" : undefined
                            }
                            className={cn(
                                isChanged(row.original) &&
                                    "bg-amber-50 dark:bg-amber-950/30"
                            )}
                        >
                            {row.getVisibleCells().map((cell) => (
                                <TableCell
                                    key={cell.id}
                                    className={cellClass(cell.column.id)}
                                >
                                    {renderCell(cell)}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell
                            colSpan={columnCount}
                            className="h-24 text-center"
                        >
                            {emptyMessage}
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    )
}
