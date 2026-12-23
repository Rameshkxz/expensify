import { getRecurring } from "@/lib/recurring/queries"
import { RecurringOverview } from "@/features/recurring/components/recurring-overview"

export default async function RecurringPage() {
    return <RecurringOverview rules={await getRecurring()} />
}

export const metadata = { title: "Recurring" }
