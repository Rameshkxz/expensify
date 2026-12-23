"use client"
// Users list for one admin tab. Search is client-side over the loaded list.
import { useMemo, useState } from "react"
import { format } from "date-fns"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import type { AdminUserRow } from "@/lib/admin/users"
import {
    canChangeRole,
    canDeleteAccount,
    canEditCredentials,
    type Actor,
} from "@/lib/admin/permissions"
import { RoleBadge } from "./role-badge"
import { ManageUserDialog } from "./manage-user/manage-user-dialog"

type AdminUsersTableProps = {
    users: AdminUserRow[]
    viewer: Actor
    emptyMessage: string
}

export function AdminUsersTable({
    users,
    viewer,
    emptyMessage,
}: AdminUsersTableProps) {
    const [query, setQuery] = useState("")
    const isSuperAdmin = viewer.role === "SUPER_ADMIN"
    const columnCount = isSuperAdmin ? 5 : 3

    // ponytail: loads every user and filters in the browser; move search +
    // pagination into getAdminUsers once the user count reaches the thousands.
    const visible = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return users
        return users.filter(
            (u) =>
                u.username.toLowerCase().includes(q) ||
                u.email?.toLowerCase().includes(q)
        )
    }, [users, query])

    // why a row has no "Manage" button
    function rowNote(user: AdminUserRow) {
        if (user.id === viewer.id) return "You"
        if (user.envManaged) return "Managed via env"
        return null
    }

    // "Manage" button, or why there isn't one (super admins only)
    function actions(user: AdminUserRow) {
        const roleOk = canChangeRole(viewer, user)
        const credsOk = canEditCredentials(viewer, user)
        return roleOk || credsOk ? (
            <ManageUserDialog
                user={user}
                canChangeRole={roleOk}
                canEditCredentials={credsOk}
                canDeleteAccount={canDeleteAccount(viewer, user)}
            />
        ) : (
            <span className="text-xs text-muted-foreground">
                {rowNote(user)}
            </span>
        )
    }

    const badges = (user: AdminUserRow) => (
        <>
            <RoleBadge role={user.role} />
            {user.banned && (
                <Badge variant="destructive" className="ml-1.5">
                    Banned
                </Badge>
            )}
        </>
    )
    const joined = (user: AdminUserRow) =>
        format(new Date(user.created_at), "MMM d, yyyy")
    const empty = query ? "No matches." : emptyMessage

    return (
        <div className="space-y-3">
            <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                    isSuperAdmin
                        ? "Search by username or email..."
                        : "Search by username..."
                }
                aria-label="Search users"
                className="max-w-xs"
            />
            {/* phones: cards */}
            {visible.length === 0 ? (
                <p className="rounded-md border py-8 text-center text-sm text-muted-foreground md:hidden">
                    {empty}
                </p>
            ) : (
                <ul className="divide-y rounded-md border md:hidden">
                    {visible.map((user) => (
                        <li key={user.id} className="space-y-1.5 p-3">
                            <div className="flex items-center justify-between gap-2">
                                <p className="min-w-0 truncate font-medium">
                                    {user.username}
                                </p>
                                {isSuperAdmin && (
                                    <div className="shrink-0">
                                        {actions(user)}
                                    </div>
                                )}
                            </div>
                            {isSuperAdmin && (
                                <p className="truncate text-sm text-muted-foreground">
                                    {user.email ?? "—"}
                                </p>
                            )}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>{badges(user)}</div>
                                <span className="text-xs text-muted-foreground">
                                    Joined {joined(user)}
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {/* md and up: the table */}
            <div className="hidden overflow-x-auto rounded-md border md:block">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Username</TableHead>
                            {isSuperAdmin && <TableHead>Email</TableHead>}
                            <TableHead>Role</TableHead>
                            <TableHead>Joined</TableHead>
                            {isSuperAdmin && (
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            )}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {visible.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={columnCount}
                                    className="h-20 text-center text-muted-foreground"
                                >
                                    {empty}
                                </TableCell>
                            </TableRow>
                        ) : (
                            visible.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">
                                        {user.username}
                                    </TableCell>
                                    {isSuperAdmin && (
                                        <TableCell className="text-muted-foreground">
                                            {user.email ?? "—"}
                                        </TableCell>
                                    )}
                                    <TableCell>{badges(user)}</TableCell>
                                    <TableCell>{joined(user)}</TableCell>
                                    {isSuperAdmin && (
                                        <TableCell className="text-right">
                                            {actions(user)}
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
