"use client"
// Income page: month switcher, Income / Spent / Saved, and the month's list.
import { format } from "date-fns"
import { Pencil, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatCard } from "@/components/dashboard/stat-card"
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog"
import { MonthSwitcher } from "@/components/shared/month-switcher"
import { useMoney } from "@/components/shared/currency-provider"
import { deleteIncome } from "@/actions/income"
import type { IncomeView } from "@/lib/income/queries"
import { IncomeFormDialog } from "./income-form-dialog"

type IncomeOverviewProps = {
    year: number
    month: number // 1-12
    incomes: IncomeView[]
    totalIncome: number
    totalSpent: number
    saved: number
    sources: string[]
}

export function IncomeOverview({
    year,
    month,
    incomes,
    totalIncome,
    totalSpent,
    saved,
    sources,
}: IncomeOverviewProps) {
    const { money } = useMoney()
    const shown = new Date(year, month - 1, 1)

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-xl font-bold">Income</h2>
                    <p className="text-sm text-muted-foreground">
                        What came in, and what you kept.
                    </p>
                </div>
                <IncomeFormDialog
                    sources={sources}
                    trigger={
                        <Button size="sm">
                            <Plus className="mr-1 h-4 w-4" />
                            Add income
                        </Button>
                    }
                />
            </div>

            <MonthSwitcher
                basePath="/dashboard/income"
                year={year}
                month={month}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard label="Income" value={money(totalIncome)} />
                <StatCard label="Spent" value={money(totalSpent)} />
                <StatCard
                    label={saved < 0 ? "Overspent" : "Saved"}
                    value={money(Math.abs(saved))}
                />
            </div>

            {incomes.length === 0 ? (
                <p className="rounded-md border py-10 text-center text-sm text-muted-foreground">
                    No income recorded in {format(shown, "MMMM yyyy")}.
                </p>
            ) : (
                <ul className="divide-y rounded-md border">
                    {incomes.map((income) => (
                        <IncomeRow
                            key={income.id}
                            income={income}
                            sources={sources}
                        />
                    ))}
                </ul>
            )}
        </div>
    )
}

function IncomeRow({
    income,
    sources,
}: {
    income: IncomeView
    sources: string[]
}) {
    const { money } = useMoney()
    return (
        <li className="flex items-center gap-3 p-3">
            <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{income.source}</p>
                <p className="truncate text-xs text-muted-foreground">
                    {format(new Date(income.receivedOn), "MMM d")} ·{" "}
                    {income.transactionType === "CASH" ? "Cash" : "Online"}
                    {income.note && ` · ${income.note}`}
                </p>
            </div>
            <span className="shrink-0 font-semibold text-emerald-700 dark:text-emerald-400">
                +{money(income.amount)}
            </span>
            <IncomeFormDialog
                income={income}
                sources={sources}
                trigger={
                    <Button variant="ghost" size="icon" aria-label="Edit income">
                        <Pencil className="h-4 w-4" />
                    </Button>
                }
            />
            <ConfirmDeleteDialog
                label="income"
                description={`${income.source}, ${money(income.amount)}. This can't be undone.`}
                onConfirm={() => deleteIncome(income.id)}
            />
        </li>
    )
}
