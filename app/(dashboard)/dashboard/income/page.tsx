// Income for one month (?month=2026-08), defaulting to this month.
import { getIncomeMonth } from "@/lib/income/queries"
import { IncomeOverview } from "@/features/income/components/income-overview"

export default async function IncomePage({
    searchParams,
}: {
    searchParams: Promise<{ month?: string | string[] }>
}) {
    const { month } = await searchParams
    const data = await getIncomeMonth(
        typeof month === "string" ? month : undefined
    )
    return <IncomeOverview {...data} />
}

export const metadata = { title: "Income" }
