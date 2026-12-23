// app/dashboard/page.tsx
import { Suspense } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    CashVsOnlineChart,
    WeeklySpendingChart,
} from "@/components/dashboard/dashboard-charts"
import { StatCard } from "@/components/dashboard/stat-card"
import { RecentExpensesCard } from "@/components/dashboard/recent-expenses-card"
import { CardSkeleton, StatCardsSkeleton } from "@/components/shared/skeletons"
import { getRecentExpenses } from "@/lib/expenses/queries"
import requireUser from "@/lib/auth/getCurrentUser"
import { userTimeZone } from "@/lib/auth/timezone"
import { Money } from "@/components/shared/currency-provider"
import {
    getAverageDailySpend,
    getCashVsOnlineSplit,
    getDailyExpense,
    getMonthlyExpense,
    getMonthOverMonthComparison,
    getWeeklyExpense,
    getWeeklySpendingTrend,
} from "@/lib/expenses/stats"
import { MonthComparisonCard } from "@/components/dashboard/month-comparison-card"
import { IncomeVsExpenseCard } from "@/components/dashboard/income-vs-expense-card"
import { getIncomeMonth } from "@/lib/income/queries"

const STAT_GRID = "grid-cols-1 sm:grid-cols-3 lg:grid-cols-5"

// Each section fetches its own data inside a Suspense boundary, so the page
// streams: a section shows as soon as its queries finish instead of waiting
// for the slowest one. Every stat computes its period in the user's timezone.
const Dashboard = () => (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {/* for screen readers; the highlighted nav item shows where you are */}
        <h1 className="sr-only">Dashboard</h1>

        <Suspense fallback={<StatCardsSkeleton count={5} className={STAT_GRID} />}>
            <StatsRow />
        </Suspense>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Suspense fallback={<CardSkeleton chart className="lg:col-span-2" />}>
                <WeeklySpendingCard />
            </Suspense>
            <Suspense fallback={<CardSkeleton chart />}>
                <CashVsOnlineCard />
            </Suspense>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Suspense fallback={<CardSkeleton lines={5} className="lg:col-span-2 min-h-75" />}>
                <RecentExpenses />
            </Suspense>
            <Suspense fallback={<CardSkeleton className="min-h-75" />}>
                <IncomeVsExpense />
            </Suspense>
        </div>
    </div>
)

// one boundary for the row, so the five cards appear together
async function StatsRow() {
    const [daily, weekly, monthly, avgPerDay, comparison] = await Promise.all([
        getDailyExpense(),
        getWeeklyExpense(),
        getMonthlyExpense(),
        getAverageDailySpend(),
        getMonthOverMonthComparison(),
    ])
    return (
        <div className={`grid gap-4 ${STAT_GRID}`}>
            <StatCard label="Today" value={<Money amount={daily} />} />
            <StatCard label="This week" value={<Money amount={weekly} />} />
            <StatCard label="This month" value={<Money amount={monthly} />} />
            <StatCard label="Avg per day" value={<Money amount={avgPerDay} />} />
            <MonthComparisonCard {...comparison} />
        </div>
    )
}

async function WeeklySpendingCard() {
    const data = await getWeeklySpendingTrend()
    return (
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Spending this week</CardTitle>
                <p className="text-sm text-muted-foreground">
                    Daily total, Sunday to Saturday
                </p>
            </CardHeader>
            <CardContent>
                <WeeklySpendingChart data={data} />
            </CardContent>
        </Card>
    )
}

async function CashVsOnlineCard() {
    const data = await getCashVsOnlineSplit()
    return (
        <Card>
            <CardHeader>
                <CardTitle>Cash vs. online</CardTitle>
                <p className="text-sm text-muted-foreground">
                    Split by transaction type
                </p>
            </CardHeader>
            <CardContent>
                <CashVsOnlineChart data={data} />
            </CardContent>
        </Card>
    )
}

async function RecentExpenses() {
    const [expenses, user] = await Promise.all([getRecentExpenses(), requireUser()])
    return (
        <RecentExpensesCard
            className="lg:col-span-2 min-h-75"
            expenses={expenses}
            timeZone={userTimeZone(user)}
        />
    )
}

async function IncomeVsExpense() {
    const { totalIncome, totalSpent, saved } = await getIncomeMonth()
    return (
        <IncomeVsExpenseCard
            className="min-h-75"
            totalIncome={totalIncome}
            totalSpent={totalSpent}
            saved={saved}
        />
    )
}

export default Dashboard

export const metadata = { title: "Dashboard" }
