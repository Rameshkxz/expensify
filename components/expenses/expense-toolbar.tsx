"use client"
// Bar above the expenses table: search, filters, bulk edit, selection actions.
import { useEffect, useState } from "react"
import Link from "next/link"
import { Search, Trash2 } from "lucide-react"
import type { Table } from "@tanstack/react-table"
import { DataTableFilters } from "@/components/shared/data-table-filters"
import { Button } from "@/components/ui/button"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import type { useBulkCategoryEdit } from "@/hooks/use-bulk-category-edit"
import type { SetTableQuery } from "@/hooks/use-expense-table"
import type { ExpenseTablePage, TableQuery } from "@/lib/expenses/table-page"
import { cn } from "@/lib/utils"
import type { Expense } from "@/types/expenseTableTypes"
import { BulkEditControls } from "./bulk-edit-controls"
import { SelectionActions } from "./selection-actions"

type ExpenseToolbarProps = {
    table: Table<Expense>
    query: TableQuery
    setQuery: SetTableQuery
    months: ExpenseTablePage["months"]
    bulk: ReturnType<typeof useBulkCategoryEdit>
    selectedExpenses: Expense[]
    onClearSelection: () => void
}

export function ExpenseToolbar({
    table,
    query,
    setQuery,
    months,
    bulk,
    selectedExpenses,
    onClearSelection,
}: ExpenseToolbarProps) {
    const [search, setSearch] = useState(query.q)
    const selecting = !bulk.isEditing && selectedExpenses.length > 0

    // debounce typing into one navigation
    useEffect(() => {
        if (search.trim() === query.q) return
        const t = setTimeout(() => setQuery({ q: search.trim() }), 300)
        return () => clearTimeout(t)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search])

    return (
        // Always one row: selecting rows swaps the filters for the selection's
        // actions. Below lg it sticks under the navbar, since the list is long.
        <div className="sticky top-14 z-10 -mx-2 flex items-center gap-2 bg-background px-2 py-2 max-lg:[&_[data-slot=button]]:h-9 lg:static lg:mx-0 lg:border-b lg:bg-muted lg:px-4 lg:py-3 lg:[&_[data-slot=select-trigger]]:bg-background">
            <div
                className={cn(
                    "flex min-h-8 shrink-0 items-center gap-2",
                    !selecting && "order-last ml-auto"
                )}
            >
                {!selecting && (
                    <BulkEditControls
                        isEditing={bulk.isEditing}
                        changeCount={bulk.changeCount}
                        saving={bulk.saving}
                        disabled={table.getRowCount() === 0}
                        onStart={bulk.start}
                        onSave={bulk.save}
                        onCancel={bulk.cancel}
                    />
                )}
                {selecting && (
                    <SelectionActions
                        expenses={selectedExpenses}
                        onClear={onClearSelection}
                    />
                )}
                {/* below lg this link is in the filter menu */}
                {!selecting && !bulk.isEditing && (
                    <Button
                        variant="outline"
                        size="icon-sm"
                        className="hidden lg:inline-flex"
                        title="Recently deleted"
                        nativeButton={false}
                        render={<Link href="/dashboard/transactions/deleted" />}
                    >
                        <Trash2 />
                        <span className="sr-only">Recently deleted</span>
                    </Button>
                )}
            </div>
            <InputGroup
                className={cn(
                    "h-9 flex-1 bg-background lg:h-8 lg:max-w-64",
                    selecting && "hidden",
                    // small screens: leave the room to Save and Cancel
                    bulk.isEditing && "max-lg:hidden"
                )}
            >
                <InputGroupAddon>
                    <Search />
                </InputGroupAddon>
                <InputGroupInput
                    type="search"
                    placeholder="Search..."
                    aria-label="Search expenses"
                    // 16px: iPhones zoom the page into smaller inputs
                    className="text-base lg:text-xs"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </InputGroup>
            <div className={cn("shrink-0", selecting && "hidden")}>
                <DataTableFilters
                    table={table}
                    period={query.period}
                    months={months}
                    onPeriodChange={(period) => setQuery({ period })}
                    // "none" = uncategorized, null = every category
                    category={query.uncategorized ? "none" : query.category}
                    onCategoryChange={(key) =>
                        setQuery({
                            category: key && key !== "none" ? key : null,
                            uncategorized: key === "none",
                        })
                    }
                >
                    <Link
                        href="/dashboard/transactions/deleted"
                        className="flex items-center gap-2 border-t pt-3 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <Trash2 className="h-4 w-4" />
                        Recently deleted
                    </Link>
                </DataTableFilters>
            </div>
        </div>
    )
}
