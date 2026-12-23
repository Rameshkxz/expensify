"use client"
// State behind the expenses table. The URL holds the query (filters, page);
// the server returns the matching rows (lib/expenses/table-page.ts). This maps
// both to a TanStack table and keeps the row selection.
import { useState, useTransition } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
    type ColumnFiltersState,
    getCoreRowModel,
    type PaginationState,
    type RowSelectionState,
    type Updater,
    useReactTable,
} from "@tanstack/react-table"
import { columns } from "@/components/expenses/columns"
import { nextScrollSize } from "@/lib/expenses/page-size"
import type { ExpenseTablePage, TableQuery } from "@/lib/expenses/table-page"

export type SetTableQuery = (patch: Partial<TableQuery>) => void

const resolve = <T>(updater: Updater<T>, old: T) =>
    typeof updater === "function" ? (updater as (o: T) => T)(old) : updater

export function useExpenseTable(
    query: TableQuery,
    page: ExpenseTablePage,
    isEditing: boolean // bulk edit: hides the checkbox and menu columns
) {
    const router = useRouter()
    const pathname = usePathname()
    const [isPending, startTransition] = useTransition()
    // separate, so scrolling doesn't dim the list like a filter change does
    const [isLoadingMore, startLoadingMore] = useTransition()
    // keyed by expense id (getRowId), so selection survives pagination
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

    /** The URL for a changed query; any filter change goes to page 1. */
    function urlFor(patch: Partial<TableQuery>) {
        const next = { ...query, page: 1, ...patch }
        const params = new URLSearchParams()
        params.set("period", next.period)
        if (next.type) params.set("type", next.type)
        if (next.category) params.set("cat", next.category)
        if (next.q) params.set("q", next.q)
        if (next.uncategorized) params.set("uncat", "1")
        if (next.page > 1) params.set("page", String(next.page))
        params.set("size", String(next.size))
        return `${pathname}?${params}`
    }
    const setQuery: SetTableQuery = (patch) => {
        // dropdowns also report picking the option that's already selected
        const keys = Object.keys(patch) as (keyof TableQuery)[]
        if (keys.every((key) => patch[key] === query[key])) return
        startTransition(() => router.replace(urlFor(patch), { scroll: false }))
    }

    // phones: one longer first page per scroll step; null when all are loaded
    const nextSize = nextScrollSize(query.page, query.size, page.rowCount)
    const loadMore =
        nextSize === null
            ? null
            : () =>
                  startLoadingMore(() =>
                      router.replace(urlFor({ size: nextSize }), {
                          scroll: false,
                      })
                  )

    const pagination: PaginationState = {
        pageIndex: query.page - 1,
        pageSize: query.size,
    }
    // the filter UI talks to columns; map them to/from the URL query
    const columnFilters: ColumnFiltersState = [
        ...(query.type ? [{ id: "transaction_type", value: query.type }] : []),
        ...(query.uncategorized ? [{ id: "category", value: true }] : []),
    ]

    const table = useReactTable({
        data: page.rows,
        columns,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        manualFiltering: true,
        rowCount: page.rowCount,
        onPaginationChange: (updater) => {
            const next = resolve(updater, pagination)
            setQuery({ page: next.pageIndex + 1, size: next.pageSize })
        },
        onColumnFiltersChange: (updater) => {
            const next = resolve(updater, columnFilters)
            const value = (id: string) => next.find((f) => f.id === id)?.value
            setQuery({
                type: (value("transaction_type") as TableQuery["type"]) ?? null,
                uncategorized: value("category") === true,
            })
        },
        onRowSelectionChange: setRowSelection,
        getRowId: (row) => row.id,
        state: {
            pagination,
            columnFilters,
            rowSelection,
            columnVisibility: { actions: !isEditing, select: !isEditing },
        },
    })

    return {
        table,
        setQuery,
        isPending,
        loadMore,
        isLoadingMore,
        // only rows on this page: a row selected elsewhere is never deleted by surprise
        selectedExpenses: table
            .getSelectedRowModel()
            .rows.map((row) => row.original),
        clearSelection: () => setRowSelection({}),
    }
}
