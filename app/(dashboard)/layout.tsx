import { getMonthlyExpense } from "@/lib/expenses/stats"
import { getBudgetAlerts } from "@/lib/budgets/queries"
import { DashboardShell } from "@/features/dashboard/components/dashboard-shell"
import requireUser from "@/lib/auth/getCurrentUser"
import { hasRole } from "@/lib/auth/roles"
import { Toaster } from "sonner"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { TimezoneSync } from "@/features/dashboard/components/timezone-sync"
import { CurrencyProvider } from "@/components/shared/currency-provider"
export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // "this month" is resolved in the user's timezone inside the action
    const [viewer, monthlyAmount, budgetAlerts, cookieStore] = await Promise.all([
        requireUser(),
        getMonthlyExpense(),
        getBudgetAlerts(),
        cookies(),
    ])
    // first visit after sign-up: pick currency/timezone first
    if (viewer.onboarded_at === null) redirect("/welcome")

    return (
        <CurrencyProvider currency={viewer.currency}>
            <DashboardShell
                defaultCollapsed={cookieStore.get("sidebar_collapsed")?.value === "1"}
                monthlyAmount={monthlyAmount}
                budgetAlerts={budgetAlerts}
                // UI hint only — /dashboard/admin enforces the role itself
                showAdminLink={hasRole(viewer.role, "ADMIN")}
            >
                {/* phones (<600px, sonner's own breakpoint): sit above the tab bar */}
                <Toaster
                    richColors
                    mobileOffset={{
                        bottom: "calc(4rem + env(safe-area-inset-bottom) + 12px)",
                    }}
                />
                {/* first visit only: save the browser's timezone */}
                {viewer.timezone === null && <TimezoneSync />}
                {children}
            </DashboardShell>
        </CurrencyProvider>
    )
}
