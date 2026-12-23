"use client"
// Sidebar footer: who's signed in, with a menu for settings and logout.
import { useState } from "react"
import Link from "next/link"
import { useClerk, useUser } from "@clerk/nextjs"
import { ChevronsUpDown, LogOut, Settings } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import getInitials from "@/lib/helpers/nameUtility"

const itemClass =
    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"

export function SidebarUserMenu({
    collapsed,
    onNavigate,
}: {
    collapsed: boolean
    onNavigate?: () => void
}) {
    const { user } = useUser()
    const { signOut } = useClerk()
    const [open, setOpen] = useState(false)
    if (!user) return null

    const name = user.fullName ?? user.firstName ?? "Account"
    const email = user.primaryEmailAddress?.emailAddress

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                className={cn(
                    "flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-accent",
                    collapsed && "justify-center"
                )}
                aria-label="Account menu"
            >
                <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage src={user.imageUrl} alt={name} />
                    <AvatarFallback className="text-xs">
                        {getInitials(name)}
                    </AvatarFallback>
                </Avatar>
                {!collapsed && (
                    <>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                                {name}
                            </p>
                            {email && (
                                <p className="truncate text-xs text-muted-foreground">
                                    {email}
                                </p>
                            )}
                        </div>
                        <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </>
                )}
            </PopoverTrigger>
            <PopoverContent
                side={collapsed ? "right" : "top"}
                align={collapsed ? "end" : "start"}
                className="w-56 gap-0.5 rounded-md p-1"
            >
                <Link
                    href="/dashboard/settings"
                    className={itemClass}
                    onClick={() => {
                        setOpen(false)
                        onNavigate?.()
                    }}
                >
                    <Settings className="h-4 w-4" />
                    Settings
                </Link>
                <button
                    type="button"
                    className={cn(itemClass, "text-destructive")}
                    onClick={() => signOut({ redirectUrl: "/" })}
                >
                    <LogOut className="h-4 w-4" />
                    Log out
                </button>
            </PopoverContent>
        </Popover>
    )
}
