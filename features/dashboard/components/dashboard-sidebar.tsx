"use client"
import { adminNavItem, navItems } from "@/constants/sidebar-constants"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Wallet } from "lucide-react"
import { cn } from "@/lib/utils"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { SidebarUserMenu } from "./sidebar-user-menu"

function NavLinks({
    collapsed,
    showAdminLink,
}: {
    collapsed: boolean
    showAdminLink: boolean
}) {
    const pathname = usePathname()
    const items = showAdminLink ? [...navItems, adminNavItem] : navItems

    return (
        <nav className="flex flex-col gap-1 px-2">
            {items.map(({ label, href, icon: Icon }) => {
                const isActive = pathname === href

                const link = (
                    <Link
                        href={href}
                        className={cn(
                            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                            "hover:bg-accent hover:text-accent-foreground",
                            isActive
                                ? "bg-accent text-accent-foreground"
                                : "text-muted-foreground",
                            collapsed && "justify-center px-0"
                        )}
                    >
                        <Icon className="h-4.5 w-4.5 shrink-0" />
                        {!collapsed && (
                            <span className="truncate">{label}</span>
                        )}
                    </Link>
                )

                if (!collapsed) {
                    return <div key={href}>{link}</div>
                }

                return (
                    <Tooltip key={href}>
                        <TooltipTrigger render={link}></TooltipTrigger>
                        <TooltipContent side="right">{label}</TooltipContent>
                    </Tooltip>
                )
            })}
        </nav>
    )
}

export function DashboardSidebar({
    collapsed,
    showAdminLink,
}: {
    collapsed: boolean
    showAdminLink: boolean
}) {
    // desktop only; phones navigate with MobileTabBar
    return (
        <>
            <aside
                className={cn(
                    "hidden border-r bg-background lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:flex-col",
                    "transition-[width] duration-200 ease-in-out",
                    collapsed ? "lg:w-16" : "lg:w-60"
                )}
            >
                <div
                    className={cn(
                        "flex h-14 items-center border-b px-4",
                        collapsed && "justify-center px-0"
                    )}
                >
                    <Wallet className="h-5 w-5 shrink-0 text-primary" />
                    {!collapsed && (
                        <span className="ml-2 truncate font-semibold tracking-tight">
                            Expensify
                        </span>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto py-3">
                    <NavLinks
                        collapsed={collapsed}
                        showAdminLink={showAdminLink}
                    />
                </div>

                <div className="border-t p-2">
                    <SidebarUserMenu collapsed={collapsed} />
                </div>
            </aside>
        </>
    )
}
