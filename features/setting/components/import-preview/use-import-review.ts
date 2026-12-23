"use client"
// State of the import review: what's removed, the tab + search that narrow
// the table, row selection, and the paginated TanStack table over it all.
import { useCallback, useMemo, useState } from "react"
import {
    getCoreRowModel,
    getPaginationRowModel,
    useReactTable,
    type RowSelectionState,
} from "@tanstack/react-table"
import { applyRemovals, type ImportPreview } from "@/lib/user/import"
import { importColumns } from "./columns"
import { SECTIONS, type Filter, type Row } from "./sections"

export function useImportReview(initialPreview: ImportPreview | null) {
    const [removed, setRemoved] = useState<Set<string>>(new Set())
    const [filter, setFilter] = useState<Filter>("all")
    const [query, setQuery] = useState("")
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

    // removals applied in the browser, same rules as the server's plan
    const preview = useMemo(
        () => (initialPreview ? applyRemovals(initialPreview, removed) : null),
        [initialPreview, removed]
    )
    const allRows = useMemo<Row[]>(
        () =>
            preview
                ? SECTIONS.flatMap(({ key }) =>
                      preview[key].map((item) => ({ ...item, section: key }))
                  )
                : [],
        [preview]
    )
    const shown = useMemo(() => {
        const q = query.trim().toLowerCase()
        return allRows.filter(
            (r) =>
                (filter === "all" || r.section === filter) &&
                (!q ||
                    [r.label, r.category, r.detail].some((v) =>
                        v?.toLowerCase().includes(q)
                    ))
        )
    }, [allRows, filter, query])

    const remove = useCallback((ids: string[]) => {
        setRemoved((prev) => new Set([...prev, ...ids]))
        setRowSelection({})
    }, [])
    const columns = useMemo(() => importColumns(remove), [remove])

    const table = useReactTable({
        data: shown,
        columns,
        getRowId: (row) => row.id,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        state: { rowSelection },
        onRowSelectionChange: setRowSelection,
        // stay on this page after removing a row; DataTablePagination clamps
        autoResetPageIndex: false,
        initialState: { pagination: { pageIndex: 0, pageSize: 50 } },
    })

    function changeView(next: { filter?: Filter; query?: string }) {
        if (next.filter !== undefined) setFilter(next.filter)
        if (next.query !== undefined) setQuery(next.query)
        setRowSelection({})
        table.setPageIndex(0)
    }

    function undoAll() {
        setRemoved(new Set())
        setRowSelection({})
    }

    return {
        table,
        preview,
        allRows,
        shown,
        removed,
        filter,
        query,
        // tabs keep their place even once all their rows are removed
        tabs: SECTIONS.filter(
            ({ key }) => (initialPreview?.[key].length ?? 0) > 0
        ),
        selectedIds: Object.keys(rowSelection),
        narrowed: filter !== "all" || query.trim() !== "",
        remove,
        changeView,
        undoAll,
    }
}
