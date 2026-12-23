// This month's income vs spending, as two bars scaled to the larger one.
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Money } from "@/components/shared/currency-provider"
import { cn } from "@/lib/utils"

type IncomeVsExpenseCardProps = {
    totalIncome: number
    totalSpent: number
    saved: number
    className?: string
}

export function IncomeVsExpenseCard({
    totalIncome,
    totalSpent,
    saved,
    className,
}: IncomeVsExpenseCardProps) {
    const max = Math.max(totalIncome, totalSpent, 1)
    const bars = [
        { label: "Income", value: totalIncome, color: "bg-emerald-500" },
        { label: "Spent", value: totalSpent, color: "bg-rose-500" },
    ]

    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle>Income vs. expense</CardTitle>
                <p className="text-sm text-muted-foreground">This month</p>
            </CardHeader>
            <CardContent className="space-y-4">
                {bars.map((bar) => (
                    <div key={bar.label} className="space-y-1">
                        <div className="flex justify-between text-sm">
                            <span>{bar.label}</span>
                            <span className="font-medium">
                                <Money amount={bar.value} />
                            </span>
                        </div>
                        <div className="h-2 bg-muted">
                            <div
                                className={cn("h-full", bar.color)}
                                style={{ width: `${(bar.value / max) * 100}%` }}
                            />
                        </div>
                    </div>
                ))}

                <div className="flex items-center justify-between border-t pt-3">
                    <span className="text-sm text-muted-foreground">
                        {saved < 0 ? "Overspent" : "Saved"}
                    </span>
                    <span
                        className={cn(
                            "text-lg font-bold",
                            saved < 0
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-emerald-700 dark:text-emerald-400"
                        )}
                    >
                        <Money amount={Math.abs(saved)} />
                    </span>
                </div>

                {totalIncome === 0 && (
                    <p className="text-xs text-muted-foreground">
                        No income recorded this month.{" "}
                        <Link
                            href="/dashboard/income"
                            className="underline hover:text-foreground"
                        >
                            Add income
                        </Link>
                    </p>
                )}
            </CardContent>
        </Card>
    )
}
