"use client"
import { useEffect, type ReactNode } from "react"
import { Table } from "@tanstack/react-table"
import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { PAGE_SIZES } from "@/lib/expenses/page-size"
import { pageNumbers } from "@/lib/helpers/page-numbers"

export function DataTablePagination<TData>({
    table,
    summary,
}: {
    table: Table<TData>
    summary?: ReactNode // shown next to the row range
}) {
    const { pageIndex, pageSize } = table.getState().pagination
    const pageCount = table.getPageCount()
    const rowCount = table.getRowCount()
    const firstRow = rowCount ? pageIndex * pageSize + 1 : 0
    const lastRow = Math.min((pageIndex + 1) * pageSize, rowCount)

    // Rows can disappear (deleted, filtered) -> keep the page in range.
    useEffect(() => {
        if (pageIndex > 0 && pageIndex >= pageCount) {
            table.setPageIndex(Math.max(pageCount - 1, 0))
        }
    }, [pageIndex, pageCount, table])

    return (
        <div className="flex items-center justify-between gap-3 py-4 text-sm">
            <div className="hidden flex-wrap items-center gap-x-4 sm:flex">
                <span className="text-muted-foreground">
                    Showing {firstRow}–{lastRow} of {rowCount}
                </span>
                {summary}
            </div>
            <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
                <div className="flex items-center gap-2">
                    <span className="hidden text-muted-foreground sm:inline">
                        Rows per page
                    </span>
                    <Select
                        value={pageSize}
                        onValueChange={(value) => {
                            // one update: size + back to page 1
                            table.setPagination({
                                pageIndex: 0,
                                pageSize: Number(value),
                            })
                        }}
                    >
                        <SelectTrigger size="sm" className="w-16">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {PAGE_SIZES.map((size) => (
                                <SelectItem key={size} value={size}>
                                    {size}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                {/* phones: a counter instead of page buttons */}
                <span className="sm:hidden">
                    {pageCount ? pageIndex + 1 : 0} / {pageCount}
                </span>
                <nav aria-label="Pagination" className="flex items-center gap-1">
                    <Button
                        variant="outline"
                        size="icon"
                        // phones: finger-sized tap target
                        className="size-9 rounded-md sm:size-8"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        <ChevronLeft />
                        <span className="sr-only">Previous page</span>
                    </Button>
                    {pageNumbers(pageIndex + 1, pageCount).map((page, i) =>
                        page === "…" ? (
                            <span
                                key={`gap-${i}`}
                                className="hidden px-1 text-muted-foreground sm:inline"
                            >
                                …
                            </span>
                        ) : (
                            <Button
                                key={page}
                                variant={
                                    page === pageIndex + 1
                                        ? "default"
                                        : "outline"
                                }
                                className="hidden min-w-8 rounded-md px-2 sm:inline-flex"
                                aria-label={`Page ${page}`}
                                aria-current={
                                    page === pageIndex + 1 ? "page" : undefined
                                }
                                onClick={() => table.setPageIndex(page - 1)}
                            >
                                {page}
                            </Button>
                        )
                    )}
                    <Button
                        variant="outline"
                        size="icon"
                        className="size-9 rounded-md sm:size-8"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        <ChevronRight />
                        <span className="sr-only">Next page</span>
                    </Button>
                </nav>
            </div>
        </div>
    )
}
