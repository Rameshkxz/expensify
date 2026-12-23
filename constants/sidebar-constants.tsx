import {
    LayoutDashboard,
    Receipt,
    Wallet,
    PieChart,
    DollarSignIcon,
    ShieldCheck,
    Target,
    Repeat,
} from "lucide-react"

export const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Transactions", href: "/dashboard/transactions", icon: Receipt },
    { label: "Income", href: "/dashboard/income", icon: Wallet },
    { label: "Budgets", href: "/dashboard/budgets", icon: Target },
    { label: "Recurring", href: "/dashboard/recurring", icon: Repeat },
    { label: "Debts", href: "/dashboard/debts", icon: DollarSignIcon },
    { label: "Reports", href: "/dashboard/reports", icon: PieChart },
]

// Shown only to ADMIN / SUPER_ADMIN (decided server-side in the dashboard layout).
export const adminNavItem = {
    label: "Admin",
    href: "/dashboard/admin",
    icon: ShieldCheck,
}
