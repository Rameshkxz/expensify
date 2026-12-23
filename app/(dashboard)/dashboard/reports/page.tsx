import {
    getCashVsOnlineSplit,
    getReportStats,
    getSpendingPerCategory,
} from "@/lib/expenses/stats"
import ExpenseReport from "@/features/reports/components/expense-report"
import { cookies } from "next/headers"
import {
    HIDDEN_COLUMNS_COOKIE,
    parseHiddenColumns,
} from "@/lib/reports/columns"

export default async function Report() {
    // periods are resolved in the user's timezone inside the actions
    const [stats, paymentTypeData, categoryWiseData, cookieStore] =
        await Promise.all([
            getReportStats(),
            getCashVsOnlineSplit(),
            getSpendingPerCategory(),
            cookies(),
        ])

    return (
        <ExpenseReport
            stats={stats}
            paymentTypeData={paymentTypeData}
            categoryWiseData={categoryWiseData}
            hiddenColumns={parseHiddenColumns(
                cookieStore.get(HIDDEN_COLUMNS_COOKIE)?.value
            )}
        />
    )
}

export const metadata = { title: "Reports" }
