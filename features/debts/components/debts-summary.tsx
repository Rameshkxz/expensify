// Top-of-page totals across all open debts, one sum per currency (no conversion).
import { StatCard } from "@/components/dashboard/stat-card"
import type { DebtView } from "@/lib/debts/serialize"
import { useMoney } from "@/components/shared/currency-provider"
import { formatMoney, type Currency } from "@/lib/money"

export function DebtsSummary({ debts }: { debts: DebtView[] }) {
    const { currency } = useMoney()
    const open = debts.filter((d) => !d.state.isSettled)
    const currencies: Currency[] = open.length
        ? [...new Set(open.map((d) => d.currency))]
        : [currency]
    // "Rs. 1,000.00 + ¥5,000"
    const sum = (list: DebtView[], pick: (d: DebtView) => number) =>
        currencies
            .map((c) =>
                formatMoney(
                    list
                        .filter((d) => d.currency === c)
                        .reduce((total, d) => total + pick(d), 0),
                    c
                )
            )
            .join(" + ")

    const borrowed = open.filter((d) => d.direction === "BORROWED")
    const lent = open.filter((d) => d.direction === "LENT")

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
                label="I owe (to settle today)"
                value={sum(borrowed, (d) => d.state.payoffToday)}
            />
            <StatCard
                label="Owed to me (to settle today)"
                value={sum(lent, (d) => d.state.payoffToday)}
            />
            <StatCard
                label="Interest on my debts, next month"
                value={sum(borrowed, (d) => d.state.nextMonthInterest)}
            />
        </div>
    )
}
