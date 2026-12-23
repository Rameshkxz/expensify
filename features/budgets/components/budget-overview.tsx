"use client"
// Budgets page: overall limit on top, one row per category budget.
// Budgets are optional — with none set, this only offers to create one.
import { Pencil, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog"
import { MonthSwitcher } from "@/components/shared/month-switcher"
import { useMoney } from "@/components/shared/currency-provider"
import { budgetStatus } from "@/lib/budgets/status"
import { cn } from "@/lib/utils"
import { deleteBudget } from "@/actions/budget"
import type { BudgetLine } from "@/lib/budgets/queries"
import { BudgetFormDialog, OVERALL } from "./budget-form-dialog"

type BudgetOverviewProps = {
    year: number
    month: number
    overall: BudgetLine | null
    categoryBudgets: BudgetLine[]
    totalSpent: number
    categories: { id: string; name: string }[]
}

const BAR = { ok: "bg-emerald-500", warn: "bg-amber-500", over: "bg-rose-500" }

export function BudgetOverview({
    year,
    month,
    overall,
    categoryBudgets,
    totalSpent,
    categories,
}: BudgetOverviewProps) {
    const { money } = useMoney()
    const budgeted = new Set(categoryBudgets.map((b) => b.categoryId))
    const options = [
        ...(overall ? [] : [{ value: OVERALL, label: "Overall (all spending)" }]),
        ...categories
            .filter((c) => !budgeted.has(c.id))
            .map((c) => ({ value: c.id, label: c.name })),
    ]
    const hasAny = overall !== null || categoryBudgets.length > 0

    const addButton = (
        <BudgetFormDialog
            options={options}
            trigger={
                <Button size="sm" disabled={options.length === 0}>
                    <Plus className="mr-1 h-4 w-4" />
                    Set budget
                </Button>
            }
        />
    )

    return (
        <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-xl font-bold">Budgets</h2>
                    <p className="text-sm text-muted-foreground">
                        Optional monthly limits. Expenses work the same without
                        them.
                    </p>
                </div>
                {addButton}
            </div>

            {!hasAny ? (
                <div className="space-y-1 rounded-md border py-10 text-center">
                    <p className="font-medium">No budgets yet</p>
                    <p className="text-sm text-muted-foreground">
                        Set an overall monthly limit, or one per category, to
                        see how your spending is tracking.
                    </p>
                </div>
            ) : (
                <>
                    <MonthSwitcher
                        basePath="/dashboard/budgets"
                        year={year}
                        month={month}
                    />

                    {overall ? (
                        <ul className="rounded-md border">
                            <BudgetRow budget={overall} options={options} />
                        </ul>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            Spent this month: {money(totalSpent)} (no
                            overall limit set)
                        </p>
                    )}

                    {categoryBudgets.length > 0 && (
                        <ul className="divide-y rounded-md border">
                            {categoryBudgets.map((b) => (
                                <BudgetRow
                                    key={b.id}
                                    budget={b}
                                    options={options}
                                />
                            ))}
                        </ul>
                    )}
                </>
            )}
        </div>
    )
}

function BudgetRow({
    budget,
    options,
}: {
    budget: BudgetLine
    options: { value: string; label: string }[]
}) {
    const { money } = useMoney()
    const { level, percent, remaining } = budgetStatus(
        budget.spent,
        budget.amount
    )

    return (
        <li className="flex items-center gap-3 p-3">
            <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-medium">{budget.name}</span>
                    <span className="shrink-0 text-sm">
                        {money(budget.spent)}
                        <span className="text-muted-foreground">
                            {" "}
                            / {money(budget.amount)}
                        </span>
                    </span>
                </div>
                <div
                    className="h-1.5 bg-muted"
                    role="progressbar"
                    aria-valuenow={percent}
                    aria-label={`${budget.name} budget used`}
                >
                    <div
                        className={cn("h-full", BAR[level])}
                        style={{ width: `${percent}%` }}
                    />
                </div>
                <p
                    className={cn(
                        "text-xs",
                        level === "over"
                            ? "font-medium text-rose-600 dark:text-rose-400"
                            : level === "warn"
                              ? "text-amber-700 dark:text-amber-400"
                              : "text-muted-foreground"
                    )}
                >
                    {remaining < 0
                        ? `${money(-remaining)} over budget`
                        : `${money(remaining)} left`}
                </p>
            </div>
            <BudgetFormDialog
                budget={budget}
                options={options}
                trigger={
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${budget.name} budget`}
                    >
                        <Pencil className="h-4 w-4" />
                    </Button>
                }
            />
            <ConfirmDeleteDialog
                label="budget"
                description={`${budget.name}: ${money(budget.amount)} a month. Your expenses stay as they are.`}
                onConfirm={() => deleteBudget(budget.id)}
            />
        </li>
    )
}
