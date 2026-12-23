// Last few expenses on the dashboard, with a link to the full table.
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatInZone } from "@/lib/dates/ranges"
import { Money } from "@/components/shared/currency-provider"
import type { Expense } from "@/types/expenseTableTypes"

export function RecentExpensesCard({
    expenses,
    timeZone,
    className,
}: {
    expenses: Expense[]
    timeZone: string
    className?: string
}) {
    return (
        <Card className={className}>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent expenses</CardTitle>
                <Link
                    href="/dashboard/transactions"
                    className="text-sm text-muted-foreground hover:underline"
                >
                    View all
                </Link>
            </CardHeader>
            <CardContent>
                {expenses.length === 0 ? (
                    <p className="py-10 text-center text-sm text-muted-foreground">
                        No expenses yet.
                    </p>
                ) : (
                    <ul className="divide-y">
                        {expenses.map((e) => (
                            <li
                                key={e.id}
                                className="flex items-center gap-3 py-2.5"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium">
                                        {e.title}
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {formatInZone(
                                            e.expense_date,
                                            timeZone,
                                            "MMM d"
                                        )}
                                        {" · "}
                                        {e.category?.name ?? "Uncategorized"}
                                        {" · "}
                                        {e.transaction_type === "CASH"
                                            ? "Cash"
                                            : "Online"}
                                    </p>
                                </div>
                                <span className="shrink-0 font-semibold">
                                    <Money amount={e.amount} />
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    )
}
