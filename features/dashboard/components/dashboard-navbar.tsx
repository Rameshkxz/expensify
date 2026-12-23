"use client"

import {
    PanelLeftClose,
    PanelLeftOpen,
    Bell,
    Plus,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUser } from "@clerk/nextjs"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import ExpenseForm from "@/components/expenses/expense-form"
import AppDialog from "@/components/shared/app-dialog"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import Link from "next/link"
import {
    Popover,
    PopoverContent,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover"
import type { BudgetAlert } from "@/lib/budgets/queries"
import { useMoney } from "@/components/shared/currency-provider"
export function DashboardNavbar({
    collapsed,
    onCollapsedChange,
    monthlyAmount,
    budgetAlerts,
}: {
    collapsed: boolean
    onCollapsedChange: (collapsed: boolean) => void
    monthlyAmount: number
    budgetAlerts: BudgetAlert[]
}) {
    const { money } = useMoney()
    const { user, isLoaded } = useUser()
    if (!isLoaded) return null
    if (!user) return null

    return (
        <header className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b bg-background/95 px-3 backdrop-blur supports-backdrop-filter:bg-background/60 sm:px-4">
            {/* Mobile navigation lives in the bottom tab bar (MobileTabBar);
                the freed-up corner greets the user instead */}
            <p className="min-w-0 truncate pl-1 text-sm font-semibold lg:hidden">
                Welcome {user.firstName ?? user.username ?? "there"} !
            </p>
            {/* Desktop: collapses sidebar to icons-only */}
            <Button
                variant="ghost"
                size="icon"
                className="hidden lg:inline-flex"
                onClick={() => onCollapsedChange(!collapsed)}
            >
                {collapsed ? (
                    <PanelLeftOpen className="h-5 w-5" />
                ) : (
                    <PanelLeftClose className="h-5 w-5" />
                )}
                <span className="sr-only">Toggle sidebar</span>
            </Button>

            <div className="flex-1" />

            {/* Balance placeholder */}
            <Tooltip>
                <TooltipTrigger>
                    <div className="hidden  cursor-pointer items-center rounded-md border bg-muted/50 px-3 py-1.5 text-sm font-medium sm:flex">
                        <span className="text-green-700">
                            {money(monthlyAmount ?? 0)}
                        </span>
                    </div>
                </TooltipTrigger>
                <TooltipContent>Total Expenses</TooltipContent>
            </Tooltip>

            {/* Add Expense */}
            <Tooltip>
                <TooltipTrigger
                    render={
                        <AppDialog
                            trigger={
                                <Button
                                    variant="outline"
                                    size="sm"
                                    // mobile: the tab bar has its own +
                                    className="hidden cursor-pointer gap-1.5 lg:inline-flex"
                                >
                                    <Plus className="h-4 w-4" />
                                    <span className="sr-only">Add expense</span>
                                </Button>
                            }
                            title="Add Expense"
                            description="Enter the details for your new expense."
                        >
                            <ExpenseForm />
                        </AppDialog>
                    }
                />
                <TooltipContent>Add Expenses</TooltipContent>
            </Tooltip>

            <Popover>
                <PopoverTrigger
                    render={
                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative"
                        />
                    }
                >
                    <Bell className="h-4.5 w-4.5" />
                    {budgetAlerts.length > 0 && (
                        <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive" />
                    )}
                    <span className="sr-only">
                        Notifications ({budgetAlerts.length})
                    </span>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80">
                    <PopoverTitle>Budget alerts</PopoverTitle>
                    {budgetAlerts.length === 0 ? (
                        <p className="text-muted-foreground">
                            All budgets on track this month.
                        </p>
                    ) : (
                        <ul className="divide-y">
                            {budgetAlerts.map((a) => (
                                <li key={a.id}>
                                    <Link
                                        href="/dashboard/budgets"
                                        className="block py-2 hover:underline"
                                    >
                                        <span className="font-medium">
                                            {a.name}
                                        </span>{" "}
                                        <span
                                            className={
                                                a.level === "over"
                                                    ? "text-destructive"
                                                    : "text-amber-600"
                                            }
                                        >
                                            {a.level === "over"
                                                ? `over by ${money(a.spent - a.amount)}`
                                                : `${Math.round((a.spent / a.amount) * 100)}% used`}
                                        </span>
                                        <span className="block text-muted-foreground">
                                            {money(a.spent)} of{" "}
                                            {money(a.amount)}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </PopoverContent>
            </Popover>

            <ThemeToggle />
        </header>
    )
}
