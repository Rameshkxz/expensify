import { ExpensesView } from "@/components/expenses/expenses-view"
import requireUser from "@/lib/auth/getCurrentUser"
import { userTimeZone } from "@/lib/auth/timezone"
import {
    getExpenseTablePage,
    parseTableQuery,
} from "@/lib/expenses/table-page"

// filters, search and page come from the URL; the server returns one page
const Transaction = async ({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>
}) => {
    const user = await requireUser()
    const zone = userTimeZone(user)
    const query = parseTableQuery(await searchParams, zone)
    const page = await getExpenseTablePage(user.id, zone, query)
    return (
        // large screens: edge to edge (-m-6 cancels the shell's padding) and
        // exactly one window tall below the 3.5rem navbar, so only rows scroll
        <div className="px-2 pb-2 lg:-m-6 lg:flex lg:h-[calc(100dvh-3.5rem)] lg:min-h-112 lg:flex-col lg:p-0">
            {/* for screen readers; the highlighted nav item shows where you are */}
            <h1 className="sr-only">Expenses</h1>
            <ExpensesView query={query} page={page} />
        </div>
    )
}

export default Transaction

export const metadata = { title: "Transactions" }
