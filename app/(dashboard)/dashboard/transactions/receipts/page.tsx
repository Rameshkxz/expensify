// Bulk receipts: /dashboard/transactions/receipts?ids=a,b,c (from the
// transactions table selection). One receipt per printed page.
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { getExpensesByIds } from "@/lib/expenses/queries"
import requireUser from "@/lib/auth/getCurrentUser"
import { userTimeZone } from "@/lib/auth/timezone"
import { sumAmounts } from "@/lib/money"
import { Money } from "@/components/shared/currency-provider"
import pluralize from "@/lib/helpers/pluralize"
import { Button } from "@/components/ui/button"
import { PrintButton } from "@/components/shared/print-button"
import { ExpenseReceipt } from "@/components/expenses/expense-receipt"

// bounds the query; SelectionActions hides the link above this
const MAX_RECEIPTS = 100

export default async function BulkReceiptsPage({
    searchParams,
}: {
    searchParams: Promise<{ ids?: string }>
}) {
    const { ids = "" } = await searchParams
    const [expenses, user] = await Promise.all([
        getExpensesByIds(ids.split(",").slice(0, MAX_RECEIPTS)),
        requireUser(),
    ])
    const timeZone = userTimeZone(user)
    const total = sumAmounts(expenses.map((e) => e.amount))

    return (
        <div className="mx-auto max-w-md space-y-4">
            <div className="flex items-center justify-between gap-2 print:hidden">
                <Button
                    variant="ghost"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/dashboard/transactions" />}
                >
                    <ArrowLeft className="mr-1 h-4 w-4" />
                    Transactions
                </Button>
                {expenses.length > 0 && <PrintButton />}
            </div>

            {expenses.length === 0 ? (
                <p className="rounded-md border py-10 text-center text-sm text-muted-foreground">
                    No receipts to show. Select expenses in Transactions first.
                </p>
            ) : (
                <>
                    <p className="text-sm text-muted-foreground print:hidden">
                        {pluralize(expenses.length, "receipt")} ·{" "}
                        <Money amount={total} /> in total. Each prints on its own page.
                    </p>
                    {expenses.map((expense) => (
                        <ExpenseReceipt
                            key={expense.id}
                            expense={expense}
                            timeZone={timeZone}
                            username={user.username}
                            // one receipt per sheet; no blank page at the end
                            className="print:break-after-page print:last:break-after-auto"
                        />
                    ))}
                </>
            )}
        </div>
    )
}

export const metadata = { title: "Receipts" }
