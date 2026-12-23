// One expense as a printable receipt. Used by the single receipt page and
// the bulk receipts page. Dates are shown in the user's timezone.
import { formatInZone } from "@/lib/dates/ranges"
import { Money } from "@/components/shared/currency-provider"
import { cn } from "@/lib/utils"

export type ReceiptExpense = {
    id: string
    title: string
    amount: number
    description: string
    expense_date: Date
    created_at: Date
    transaction_type: "CASH" | "ONLINE"
    category: { name: string } | null
}

type ExpenseReceiptProps = {
    expense: ReceiptExpense
    timeZone: string
    username: string
    className?: string
}

export function ExpenseReceipt({
    expense,
    timeZone,
    username,
    className,
}: ExpenseReceiptProps) {
    const when = (at: Date, pattern: string) =>
        formatInZone(at, timeZone, pattern)
    const rows: [string, string][] = [
        ["Date", when(expense.expense_date, "MMM d, yyyy")],
        ["Category", expense.category?.name ?? "Uncategorized"],
        ["Paid by", expense.transaction_type === "CASH" ? "Cash" : "Online"],
    ]

    return (
        <article
            className={cn(
                "rounded-lg border bg-background p-6 font-mono text-sm shadow-sm print:border-0 print:p-0 print:shadow-none",
                className
            )}
        >
            <header className="text-center">
                <p className="text-lg font-bold tracking-widest">EXPENSIFY</p>
                <p className="text-xs text-muted-foreground">Expense receipt</p>
                <p className="mt-2 text-xs">
                    No. {expense.id.slice(0, 8).toUpperCase()}
                </p>
            </header>

            <hr className="my-4 border-dashed" />

            <h2 className="text-base font-semibold break-words">
                {expense.title}
            </h2>
            <dl className="mt-3 space-y-1">
                {rows.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="text-right">{value}</dd>
                    </div>
                ))}
            </dl>

            {expense.description.trim() && (
                <>
                    <hr className="my-4 border-dashed" />
                    <p className="text-xs text-muted-foreground">Description</p>
                    <p className="mt-1 whitespace-pre-wrap break-words">
                        {expense.description}
                    </p>
                </>
            )}

            <hr className="my-4 border-dashed" />

            <div className="flex items-baseline justify-between gap-4 text-base font-bold">
                <span>TOTAL</span>
                <span><Money amount={expense.amount} /></span>
            </div>

            <hr className="my-4 border-dashed" />

            <footer className="space-y-0.5 text-center text-xs text-muted-foreground">
                <p>
                    Recorded {when(expense.created_at, "MMM d, yyyy HH:mm")} by{" "}
                    {username}
                </p>
                <p>Printed {when(new Date(), "MMM d, yyyy HH:mm")}</p>
            </footer>
        </article>
    )
}
