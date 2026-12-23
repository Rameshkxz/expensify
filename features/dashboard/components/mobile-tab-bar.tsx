"use client"
// Phone/tablet bottom bar (below lg): two pages, add expense, one page, and
// "More": a bottom sheet with the account, remaining pages, settings and
// logout. The sheet sits above the bar, which stays tappable (tapping a tab
// closes it). Desktop keeps the sidebar.
import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useClerk, useUser } from "@clerk/nextjs"
import {
    ChevronRight,
    LayoutDashboard,
    LogOut,
    Menu,
    Plus,
    Receipt,
    Settings,
    Tags,
    Target,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useBulkEditHref } from "@/hooks/use-bulk-edit-link"
import AppDialog from "@/components/shared/app-dialog"
import ExpenseForm from "@/components/expenses/expense-form"
import { adminNavItem, navItems } from "@/constants/sidebar-constants"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import getInitials from "@/lib/helpers/nameUtility"

// pages with their own tab; everything else goes under "More"
const IN_BAR = ["/dashboard", "/dashboard/transactions", "/dashboard/budgets"]
const BAR_HEIGHT = "calc(4rem + env(safe-area-inset-bottom))"

const TAB =
    "flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px]"

type NavItem = { label: string; href: string; icon: typeof Receipt }

function Tab({
    href,
    label,
    icon: Icon,
    onNavigate,
}: NavItem & { onNavigate: () => void }) {
    const pathname = usePathname()
    // sub-pages (e.g. one transaction) keep their section highlighted
    const active =
        href === "/dashboard" ? pathname === href : pathname.startsWith(href)
    return (
        <Link
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
                TAB,
                active ? "text-foreground" : "text-muted-foreground"
            )}
        >
            <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
            {label}
        </Link>
    )
}

// one row of the More sheet: icon tile, centered label, chevron
const ROW =
    "flex w-full items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent"

function RowIcon({ icon: Icon }: { icon: typeof Receipt }) {
    return (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Icon className="h-4.5 w-4.5" />
        </span>
    )
}

function Group({
    title,
    children,
}: {
    title?: string
    children: React.ReactNode
}) {
    return (
        <div className="overflow-hidden rounded-xl border bg-muted/30">
            {title && (
                <p className="border-b px-3 pt-2.5 pb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {title}
                </p>
            )}
            <div className="divide-y">{children}</div>
        </div>
    )
}

export function MobileTabBar({ showAdminLink }: { showAdminLink: boolean }) {
    const pathname = usePathname()
    const { user } = useUser()
    const { signOut } = useClerk()
    const [moreOpen, setMoreOpen] = useState(false)
    const close = () => setMoreOpen(false)

    // trap-focus leaves page scroll on (so the bar stays tappable): lock it
    // ourselves, so swiping scrolls the menu, not the page behind it
    useEffect(() => {
        if (!moreOpen) return
        const html = document.documentElement
        const prev = html.style.overflow
        html.style.overflow = "hidden"
        return () => {
            html.style.overflow = prev
        }
    }, [moreOpen])

    const pages = navItems.filter((i) => !IN_BAR.includes(i.href))
    const settings = {
        label: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
    }
    const bulkEdit = {
        label: "Bulk Category Edit",
        href: useBulkEditHref(),
        icon: Tags,
    }
    const moreActive = [...pages, adminNavItem, settings].some((i) =>
        pathname.startsWith(i.href)
    )
    const name = user?.fullName ?? user?.firstName ?? "Account"

    const row = (item: NavItem) => {
        const active = pathname.startsWith(item.href)
        return (
            <Link
                key={item.href}
                href={item.href}
                onClick={close}
                aria-current={active ? "page" : undefined}
                className={cn(ROW, active && "bg-accent")}
            >
                <RowIcon icon={item.icon} />
                <span className="flex-1 text-center">{item.label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
        )
    }

    return (
        <nav
            className={cn(
                "fixed inset-x-0 bottom-0 flex border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden",
                // above the sheet's backdrop while it's open
                moreOpen ? "z-[60]" : "z-30"
            )}
            style={{ height: BAR_HEIGHT }}
        >
            <Tab
                href="/dashboard"
                label="Home"
                icon={LayoutDashboard}
                onNavigate={close}
            />
            <Tab
                href="/dashboard/transactions"
                label="Expenses"
                icon={Receipt}
                onNavigate={close}
            />
            <div className="flex flex-1 items-center justify-center">
                <AppDialog
                    trigger={
                        <button
                            type="button"
                            onClick={close}
                            className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground"
                        >
                            <Plus className="h-6 w-6" />
                            <span className="sr-only">Add expense</span>
                        </button>
                    }
                    title="Add Expense"
                    description="Enter the details for your new expense."
                >
                    <ExpenseForm />
                </AppDialog>
            </div>
            <Tab
                href="/dashboard/budgets"
                label="Budgets"
                icon={Target}
                onNavigate={close}
            />
            {/* trap-focus: keyboard stays in the sheet, taps still reach the bar.
                    Sheet wraps only More: a dialog inside it (the + one) would
                    count as nested and lose its backdrop */}
            <Sheet
                open={moreOpen}
                onOpenChange={setMoreOpen}
                modal="trap-focus"
            >
                {/* a real trigger, so tapping More again closes the sheet */}
                <SheetTrigger
                    className={cn(
                        TAB,
                        moreActive || moreOpen
                            ? "text-foreground"
                            : "text-muted-foreground"
                    )}
                >
                    <Menu
                        className="h-5 w-5"
                        strokeWidth={moreActive || moreOpen ? 2.5 : 2}
                    />
                    More
                </SheetTrigger>
                <SheetContent
                    side="bottom"
                    showCloseButton={false}
                    overlayClassName="touch-none bg-black/30 supports-backdrop-filter:backdrop-blur-none lg:hidden"
                    className="max-h-[80dvh] gap-3 overflow-y-auto overscroll-contain rounded-t-2xl border-x px-3 pt-2 pb-3 lg:hidden"
                    style={{ bottom: BAR_HEIGHT }}
                >
                    <div className="mx-auto h-1 w-10 shrink-0 rounded-full bg-muted-foreground/30" />
                    <SheetTitle className="sr-only">More</SheetTitle>
                    <SheetClose className="sr-only">Close</SheetClose>

                    {user && (
                        <div className="flex items-center gap-3 rounded-xl border bg-background p-3">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={user.imageUrl} alt={name} />
                                <AvatarFallback className="text-xs">
                                    {getInitials(name)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">
                                    {name}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                    {user.primaryEmailAddress?.emailAddress}
                                </p>
                            </div>
                        </div>
                    )}

                    <Group>{pages.map(row)}</Group>
                    <Group>{row(bulkEdit)}</Group>
                    {showAdminLink && (
                        <Group title="Admin privileges">
                            {row(adminNavItem)}
                        </Group>
                    )}
                    <Group>
                        {row(settings)}
                        <button
                            type="button"
                            onClick={() => signOut({ redirectUrl: "/" })}
                            className={cn(ROW, "text-destructive")}
                        >
                            <RowIcon icon={LogOut} />
                            <span className="flex-1 text-center">Log out</span>
                            <ChevronRight className="h-4 w-4 opacity-50" />
                        </button>
                    </Group>
                </SheetContent>
            </Sheet>
        </nav>
    )
}
