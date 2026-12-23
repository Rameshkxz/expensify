// One debt (server component). getDebt() only returns the current user's
// own debts, so someone else's id is simply "not found".
import { notFound } from "next/navigation"
import { getDebt } from "@/lib/debts/queries"
import { CurrencyProvider } from "@/components/shared/currency-provider"
import { DebtDetail } from "@/features/debts/components/detail/debt-detail"

export default async function DebtPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const debt = await getDebt(id)
    if (!debt) notFound()
    // every amount on the page is in the debt's own currency
    return (
        <CurrencyProvider currency={debt.currency}>
            <DebtDetail debt={debt} />
        </CurrencyProvider>
    )
}

export const metadata = { title: "Debt" }
