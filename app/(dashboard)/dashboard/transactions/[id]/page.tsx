// One expense as a printable receipt (server component). getExpense() only
// returns the current user's own expenses, so someone else's id is "not found".
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { getExpense } from "@/lib/expenses/queries"
import requireUser from "@/lib/auth/getCurrentUser"
import { userTimeZone } from "@/lib/auth/timezone"
import { Button } from "@/components/ui/button"
import { PrintButton } from "@/components/shared/print-button"
import { ExpenseReceipt } from "@/components/expenses/expense-receipt"

export default async function ExpenseReceiptPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const [expense, user] = await Promise.all([getExpense(id), requireUser()])
    if (!expense) notFound()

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
                <PrintButton />
            </div>

            <ExpenseReceipt
                expense={expense}
                timeZone={userTimeZone(user)}
                username={user.username}
            />
        </div>
    )
}

export const metadata = { title: "Receipt" }
