// Budgets for one month (?month=2026-08), defaulting to this month.
import { getBudgetMonth } from "@/lib/budgets/queries"
import { BudgetOverview } from "@/features/budgets/components/budget-overview"

export default async function BudgetsPage({
    searchParams,
}: {
    searchParams: Promise<{ month?: string | string[] }>
}) {
    const { month } = await searchParams
    const data = await getBudgetMonth(
        typeof month === "string" ? month : undefined
    )
    return <BudgetOverview {...data} />
}

export const metadata = { title: "Budgets" }
