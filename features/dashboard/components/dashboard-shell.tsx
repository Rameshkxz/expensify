"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { DashboardSidebar } from "./dashboard-sidebar"
import { DashboardNavbar } from "./dashboard-navbar"
import { MobileTabBar } from "./mobile-tab-bar"
import type { BudgetAlert } from "@/lib/budgets/queries"
type DashboardShellProps = {
    children: React.ReactNode
    monthlyAmount: number
    budgetAlerts: BudgetAlert[]
    showAdminLink: boolean
    defaultCollapsed: boolean
}
export function DashboardShell({
    children,
    monthlyAmount,
    budgetAlerts,
    showAdminLink,
    defaultCollapsed,
}: DashboardShellProps) {
    const [collapsed, setCollapsedState] = useState(defaultCollapsed)
    // cookie (not localStorage) so the server renders the saved state — no flash on load
    const setCollapsed = (value: boolean) => {
        setCollapsedState(value)
        document.cookie = `sidebar_collapsed=${value ? 1 : 0}; path=/; max-age=31536000; samesite=lax`
    }

    return (
        <div className="min-h-screen bg-muted/20 print:bg-transparent">
            {/* printing prints only the page content, not the app chrome */}
            <div className="contents print:hidden">
                <DashboardSidebar
                    collapsed={collapsed}
                    showAdminLink={showAdminLink}
                />
            </div>

            <div
                className={cn(
                    "transition-[margin] duration-200 ease-in-out print:ml-0",
                    collapsed ? "lg:ml-16" : "lg:ml-60"
                )}
            >
                <div className="contents print:hidden">
                    <DashboardNavbar
                        collapsed={collapsed}
                        onCollapsedChange={setCollapsed}
                        monthlyAmount={monthlyAmount}
                        budgetAlerts={budgetAlerts}
                    />
                </div>
                {/* bottom padding clears the mobile tab bar */}
                <main className="px-4 pt-4 pb-28 sm:px-6 sm:pt-6 lg:pb-6 print:p-0 print:pb-0">
                    {children}
                </main>
            </div>

            <MobileTabBar showAdminLink={showAdminLink} />
        </div>
    )
}
