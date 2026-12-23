// One debt in the list: who, how much is owed today, and what's next.
import Link from "next/link"
import { format } from "date-fns"
import { ChevronRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { DebtView } from "@/lib/debts/serialize"
import {
    CurrencyProvider,
    useMoney,
} from "@/components/shared/currency-provider"
import { DeleteDebtButton } from "./detail/delete-debt-button"

export function DebtCard({ debt }: { debt: DebtView }) {
    return (
        <CurrencyProvider currency={debt.currency}>
            <DebtCardBody debt={debt} />
        </CurrencyProvider>
    )
}

function DebtCardBody({ debt }: { debt: DebtView }) {
    const { money } = useMoney()
    const { state } = debt

    // delete sits beside the Link, not inside it: a button can't nest in an
    // anchor, and dialog clicks would bubble up and navigate
    return (
        <div className="flex items-center gap-1 rounded-xl border bg-background pr-2 transition-colors hover:border-foreground/20 hover:bg-muted/40">
            <Link
                href={`/dashboard/debts/${debt.id}`}
                className="flex min-w-0 flex-1 items-center gap-3 p-4"
            >
                <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                        <p className="truncate font-medium">
                            {debt.counterparty}
                        </p>
                        {state.isSettled ? (
                            <Badge variant="secondary">Settled</Badge>
                        ) : state.interestDue > 0 ? (
                            <Badge variant="destructive">Interest due</Badge>
                        ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {money(debt.principal)} at {debt.monthlyRate}% /
                        month · since{" "}
                        {format(new Date(debt.startDate), "MMM d, yyyy")}
                    </p>
                    {!state.isSettled && state.nextPostingDate && (
                        <p className="text-xs text-muted-foreground">
                            Next interest {money(state.nextMonthInterest)} on{" "}
                            {format(new Date(state.nextPostingDate), "MMM d")}
                        </p>
                    )}
                </div>
                <div className="shrink-0 text-right">
                    <p className="text-xs text-muted-foreground">
                        {state.isSettled ? "Paid" : "To settle today"}
                    </p>
                    <p className="font-semibold">
                        {money(
                            state.isSettled
                                ? state.totalPaid
                                : state.payoffToday
                        )}
                    </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </Link>
            <DeleteDebtButton
                debtId={debt.id}
                counterparty={debt.counterparty}
                paymentCount={debt.payments.length}
                iconOnly
            />
        </div>
    )
}
