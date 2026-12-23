"use client"
// Stats + per-category split for whatever the table is filtered to.
// Clicking a category segment/chip filters the table to it.
import { cn } from "@/lib/utils"
import { useMoney } from "@/components/shared/currency-provider"
import type { ExpenseTablePage } from "@/lib/expenses/table-page"

// used when a category has no color of its own
const PALETTE = [
    "#3b82f6",
    "#f59e0b",
    "#10b981",
    "#ef4444",
    "#8b5cf6",
    "#06b6d4",
    "#ec4899",
    "#84cc16",
]

type ExpenseSummaryProps = {
    page: ExpenseTablePage
    // selected category id; "none" = uncategorized; null = all
    selected: string | null
    onSelect: (categoryId: string | null) => void
}

export function ExpenseSummary({ page, selected, onSelect }: ExpenseSummaryProps) {
    const { money } = useMoney()
    const { summary, total, rowCount } = page
    const breakdownTotal = summary.breakdown.reduce((s, c) => s + c.total, 0)
    const segments = summary.breakdown.map((c, i) => ({
        ...c,
        key: c.categoryId ?? "none",
        color: c.color ?? PALETTE[i % PALETTE.length],
        pct: breakdownTotal ? (c.total / breakdownTotal) * 100 : 0,
    }))
    const toggle = (key: string) => onSelect(selected === key ? null : key)

    const stats = [
        { label: "Total spent", value: money(total) },
        { label: "Transactions", value: String(rowCount) },
        { label: "Daily average", value: money(summary.dailyAverage) },
        { label: "Largest expense", value: money(summary.largest) },
    ]

    return (
        <div className="mb-2 space-y-3">
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                {stats.map((s) => (
                    <div key={s.label} className="rounded-md border px-3 py-2">
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                        <p className="mt-0.5 text-lg font-semibold tracking-tight">
                            {s.value}
                        </p>
                    </div>
                ))}
            </div>

            {segments.length > 0 && (
                <div className="space-y-2">
                    <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
                        {segments.map((s) => (
                            <button
                                key={s.key}
                                type="button"
                                title={`${s.name}: ${money(s.total)}`}
                                aria-label={`Filter by ${s.name}`}
                                onClick={() => toggle(s.key)}
                                className={cn(
                                    "h-full transition-opacity",
                                    selected && selected !== s.key && "opacity-30"
                                )}
                                style={{ width: `${s.pct}%`, backgroundColor: s.color }}
                            />
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {segments.map((s) => (
                            <button
                                key={s.key}
                                type="button"
                                onClick={() => toggle(s.key)}
                                aria-pressed={selected === s.key}
                                className={cn(
                                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs transition-colors hover:bg-muted",
                                    selected === s.key && "border-foreground bg-muted",
                                    selected && selected !== s.key && "opacity-50"
                                )}
                            >
                                <span
                                    className="size-2 rounded-full"
                                    style={{ backgroundColor: s.color }}
                                />
                                {s.name}
                                <span className="text-muted-foreground">
                                    {Math.round(s.pct)}% · {money(s.total)}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
