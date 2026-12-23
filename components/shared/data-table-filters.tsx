"use client"
// Period + category + payment-type filters. Inline on lg+ screens; below that
// they sit behind one filter button, so the toolbar stays on a single row.
import type { ReactNode } from "react"
import { Table } from "@tanstack/react-table"
import { SlidersHorizontal } from "lucide-react"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { DAY_PERIODS } from "@/lib/dates/table-period"
import { useCategories } from "@/hooks/use-categories"

const PAYMENT_TYPES = [
    { value: "all", label: "All payments" },
    { value: "CASH", label: "Cash" },
    { value: "ONLINE", label: "Online" },
]

type DataTableFiltersProps<TData> = {
    table: Table<TData>
    period: string
    months: { value: string; label: string }[]
    onPeriodChange: (period: string) => void
    // category id, "none" = uncategorized, null = all
    category: string | null
    onCategoryChange: (category: string | null) => void
    children?: ReactNode // extra row in the small-screen menu
}

export function DataTableFilters<TData>(props: DataTableFiltersProps<TData>) {
    const paymentTypeFilter = props.table
        .getColumn("transaction_type")
        ?.getFilterValue() as string | undefined
    const activeCount =
        // the current month (first option) is the default, not a filter
        (props.period !== props.months[0]?.value ? 1 : 0) +
        (paymentTypeFilter ? 1 : 0) +
        (props.category ? 1 : 0)

    return (
        <>
            {/* lg and up: controls inline in the toolbar */}
            <div className="hidden items-center gap-2 lg:flex">
                <FilterControls {...props} />
            </div>

            {/* smaller: one button that opens the same controls */}
            <Popover>
                <PopoverTrigger
                    render={
                        <Button
                            variant="outline"
                            className="lg:hidden"
                        >
                            <SlidersHorizontal className="h-4 w-4" />
                            <span className="sr-only">Filters</span>
                            {activeCount > 0 && (
                                <span className="rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground">
                                    {activeCount}
                                </span>
                            )}
                        </Button>
                    }
                />
                <PopoverContent align="end" className="w-64 space-y-3 p-3">
                    <FilterControls {...props} stacked />
                    {props.children}
                </PopoverContent>
            </Popover>
        </>
    )
}

function FilterControls<TData>({
    table,
    period,
    months,
    onPeriodChange,
    category,
    onCategoryChange,
    stacked = false,
}: DataTableFiltersProps<TData> & { stacked?: boolean }) {
    const { data: categories = [] } = useCategories()
    const categoryItems = [
        { value: "all", label: "All categories" },
        ...categories
            .filter((c) => c.isActive || c.id === category)
            .map((c) => ({ value: c.id ?? "none", label: c.name })),
    ]
    const paymentTypeFilter =
        (table.getColumn("transaction_type")?.getFilterValue() as string) ?? "all"

    return (
        <>
            <Select
                items={[...months, ...DAY_PERIODS]}
                value={period}
                onValueChange={(value) => {
                    onPeriodChange(value ?? "all")
                }}
            >
                <SelectTrigger
                    className={stacked ? "w-full" : "w-40"}
                    aria-label="Period"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {months.map((month) => (
                        <SelectItem key={month.value} value={month.value}>
                            {month.label}
                        </SelectItem>
                    ))}
                    <SelectSeparator />
                    {DAY_PERIODS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                            {p.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select
                items={categoryItems}
                value={category ?? "all"}
                onValueChange={(value) =>
                    onCategoryChange(!value || value === "all" ? null : value)
                }
            >
                <SelectTrigger
                    className={stacked ? "w-full" : "w-40"}
                    aria-label="Category"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {categoryItems.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                            {c.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select
                items={PAYMENT_TYPES}
                value={paymentTypeFilter}
                onValueChange={(value) =>
                    table
                        .getColumn("transaction_type")
                        ?.setFilterValue(
                            !value || value === "all" ? undefined : value
                        )
                }
            >
                <SelectTrigger
                    className={stacked ? "w-full" : "w-36"}
                    aria-label="Payment type"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {PAYMENT_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                            {t.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </>
    )
}
