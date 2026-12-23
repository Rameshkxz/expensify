// Reports page body. Data comes from the server page as props; a mutation
// elsewhere revalidates the route, so no client refetching is needed.
import ExpenseTypeBreakdown from "@/features/reports/components/expense-type-breakdown"
import CategoryWiseBreakdown from "@/features/reports/components/category-wise-breakdown"
import { StatCard } from "@/components/dashboard/stat-card"
import { ReportFooter } from "@/features/reports/components/report-footer"
import {
    ReportStats,
    PaymentTypeData,
    CategoryData,
} from "@/features/reports/types"
import { Money } from "@/components/shared/currency-provider"
import { IncomeImportButton } from "@/features/reports/components/income-import-button"

function ExpenseReport({
    stats,
    paymentTypeData,
    categoryWiseData,
    hiddenColumns,
}: {
    stats: ReportStats
    paymentTypeData: PaymentTypeData
    categoryWiseData: CategoryData
    hiddenColumns: string[]
}) {
    const statCards = [
        { label: "Total transactions", value: String(stats.totalTransactions) },
        { label: "This year", value: <Money amount={stats.yearlyExpense} /> },
        { label: "This month", value: <Money amount={stats.monthlySpending} /> },
        { label: "This week", value: <Money amount={stats.weeklySpending} /> },
        { label: "Today", value: <Money amount={stats.dailySpending} /> },
    ]

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold">Report</h2>
                <IncomeImportButton />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {statCards.map((s) => (
                    <StatCard key={s.label} label={s.label} value={s.value} />
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CategoryWiseBreakdown data={categoryWiseData} />
                <ExpenseTypeBreakdown data={paymentTypeData} />
            </div>
            <ReportFooter hiddenColumns={hiddenColumns} />
        </div>
    )
}

export default ExpenseReport
