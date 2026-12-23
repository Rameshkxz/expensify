"use client"
// Latest audit entries. Search is client-side over the loaded list.
import { useMemo, useState } from "react"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import type { AuditRow } from "@/lib/admin/audit"

// ROLE_CHANGED -> "Role changed"
const label = (action: string) =>
    action.charAt(0) + action.slice(1).toLowerCase().replaceAll("_", " ")

export function AuditLogTable({ logs }: { logs: AuditRow[] }) {
    const [query, setQuery] = useState("")

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return logs
        return logs.filter((l) =>
            [label(l.action), l.actor, l.target, l.details].some((v) =>
                v?.toLowerCase().includes(q)
            )
        )
    }, [logs, query])
    const empty = query ? "No matches." : "Nothing logged yet."
    const when = (l: AuditRow) =>
        format(new Date(l.created_at), "MMM d, yyyy HH:mm")

    return (
        <div className="space-y-3">
            <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by action, admin or user..."
                aria-label="Search audit log"
                className="max-w-xs"
            />
            {/* phones: cards */}
            {visible.length === 0 ? (
                <p className="rounded-md border py-8 text-center text-sm text-muted-foreground md:hidden">
                    {empty}
                </p>
            ) : (
                <ul className="divide-y rounded-md border md:hidden">
                    {visible.map((l) => (
                        <li key={l.id} className="space-y-1 p-3 text-sm">
                            <div className="flex items-center justify-between gap-2">
                                <Badge variant="outline">
                                    {label(l.action)}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                    {when(l)}
                                </span>
                            </div>
                            <p>
                                <span className="font-medium">{l.actor}</span>
                                {l.target && (
                                    <span className="text-muted-foreground">
                                        {" → "}
                                        {l.target}
                                    </span>
                                )}
                            </p>
                            {l.details && (
                                <p className="break-words text-muted-foreground">
                                    {l.details}
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {/* md and up: the table */}
            <div className="hidden overflow-x-auto rounded-md border md:block">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>When</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead>By</TableHead>
                            <TableHead>User</TableHead>
                            <TableHead>Details</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {visible.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={5}
                                    className="h-20 text-center text-muted-foreground"
                                >
                                    {empty}
                                </TableCell>
                            </TableRow>
                        ) : (
                            visible.map((l) => (
                                <TableRow key={l.id}>
                                    <TableCell className="whitespace-nowrap">
                                        {when(l)}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">
                                            {label(l.action)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {l.actor}
                                    </TableCell>
                                    <TableCell>{l.target ?? "—"}</TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {l.details ?? "—"}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
            <p className="text-xs text-muted-foreground">
                Showing the latest {logs.length} entries. Details of users&apos;
                own expense actions are hidden.
            </p>
        </div>
    )
}
