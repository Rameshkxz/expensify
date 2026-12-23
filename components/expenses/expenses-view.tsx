"use client"
// The Transactions page body: banner, toolbar, rows (cards on phones, a table
// on md+) and pagination. State lives in useExpenseTable.
import { DataTablePagination } from "@/components/shared/data-table-pagination"
import { Money } from "@/components/shared/currency-provider"
import { useBulkCategoryEdit } from "@/hooks/use-bulk-category-edit"
import { useBulkEditFromUrl } from "@/hooks/use-bulk-edit-link"
import { useCategories } from "@/hooks/use-categories"
import { useExpenseTable } from "@/hooks/use-expense-table"
import { MAX_PAGE_SIZE } from "@/lib/expenses/page-size"
import { emptyMessage } from "@/lib/dates/table-period"
import type { ExpenseTablePage, TableQuery } from "@/lib/expenses/table-page"
import { cn } from "@/lib/utils"
import type { Expense } from "@/types/expenseTableTypes"
import { CategoryCellEditor } from "./category-cell-editor"
import { ExpenseCardList } from "./expense-card-list"
import { ExpenseTable } from "./expense-table"
import { LoadMoreOnScroll } from "./load-more-on-scroll"
import { ExpenseToolbar } from "./expense-toolbar"
import { UncategorizedBanner } from "./uncategorized-banner"

type ExpensesViewProps = {
    query: TableQuery
    page: ExpenseTablePage
}

export function ExpensesView({ query, page }: ExpensesViewProps) {
    const bulk = useBulkCategoryEdit()
    useBulkEditFromUrl(bulk.start)
    const {
        table,
        setQuery,
        isPending,
        loadMore,
        isLoadingMore,
        selectedExpenses,
        clearSelection,
    } = useExpenseTable(query, page, bulk.isEditing)
    const { data: categories = [], isLoading: categoriesLoading } =
        useCategories(bulk.isEditing)

    function showUncategorized() {
        // across all time, so the list matches the count
        setQuery({ period: "all", uncategorized: true, category: null })
        if (!bulk.isEditing) bulk.start()
    }

    const renderCategoryEditor = (expense: Expense) => (
        <CategoryCellEditor
            categories={categories}
            value={bulk.getCategoryId(expense)}
            onChange={(id) => bulk.pickCategory(expense, id)}
            loading={categoriesLoading}
            disabled={bulk.saving}
        />
    )

    const filtered =
        query.type || query.uncategorized || query.q || query.category
    const totalLabel = `Total (${query.type || "All"})`
    // same data for both layouts; only the presentation differs
    const listProps = {
        table,
        renderCategoryEditor: bulk.isEditing ? renderCategoryEditor : null,
        isChanged: bulk.isChanged,
        emptyMessage: filtered
            ? "No expenses match these filters."
            : emptyMessage(query.period),
    }

    return (
        <div className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
            <div className="empty:hidden lg:px-4 lg:pt-3">
                <UncategorizedBanner
                    count={page.uncategorizedCount}
                    active={query.uncategorized}
                    editing={bulk.isEditing}
                    onCategorize={showUncategorized}
                    onShowAll={() => setQuery({ uncategorized: false })}
                />
            </div>
            <ExpenseToolbar
                table={table}
                query={query}
                setQuery={setQuery}
                months={page.months}
                bulk={bulk}
                selectedExpenses={selectedExpenses}
                onClearSelection={clearSelection}
            />

            {/* md: a card. lg: fills the rest of the window, so the footer is
                always at the bottom and the rows scroll above it. */}
            <div className="flex min-h-0 flex-col md:overflow-hidden md:rounded-md md:border lg:flex-1 lg:rounded-none lg:border-0">
                <div
                    className={cn(
                        "flex min-h-0 flex-col transition-opacity lg:flex-1",
                        isPending && "pointer-events-none opacity-60"
                    )}
                >
                    <div className="md:hidden">
                        <ExpenseCardList
                            {...listProps}
                            totalLabel={totalLabel}
                            total={page.total}
                        />
                        {loadMore && (
                            <LoadMoreOnScroll
                                key={JSON.stringify(query)}
                                loading={isLoadingMore}
                                paused={isPending}
                                onLoadMore={loadMore}
                            />
                        )}
                        {!loadMore && page.rowCount > MAX_PAGE_SIZE && (
                            <p className="py-4 text-center text-sm text-muted-foreground">
                                Showing the latest {MAX_PAGE_SIZE}. Pick a
                                month to see older expenses.
                            </p>
                        )}
                    </div>
                    <div className="hidden min-h-0 flex-col md:flex lg:flex-1">
                        {/* key: a new page or filter starts at the top row */}
                        <ExpenseTable
                            key={JSON.stringify(query)}
                            {...listProps}
                        />
                    </div>
                </div>
                <div className="hidden shrink-0 border-t bg-muted/50 px-4 md:block">
                    <DataTablePagination
                        table={table}
                        summary={
                            <span className="font-semibold">
                                {totalLabel}: <Money amount={page.total} />
                            </span>
                        }
                    />
                </div>
            </div>
        </div>
    )
}
