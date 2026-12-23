"use client"
// Recurring page: every rule with its next due date, pause/edit/delete.
import { useTransition } from "react"
import { format } from "date-fns"
import { Pause, Pencil, Play, Plus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog"
import { useMoney } from "@/components/shared/currency-provider"
import { cn } from "@/lib/utils"
import {
    deleteRecurring,
    setRecurringActive,
} from "@/actions/recurring"
import type { RecurringView } from "@/lib/recurring/queries"
import { RecurringFormDialog } from "./recurring-form-dialog"

export function RecurringOverview({ rules }: { rules: RecurringView[] }) {
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-xl font-bold">Recurring</h2>
                    <p className="text-sm text-muted-foreground">
                        Rent, subscriptions, bills: added for you when due.
                    </p>
                </div>
                <RecurringFormDialog
                    trigger={
                        <Button size="sm">
                            <Plus className="mr-1 h-4 w-4" />
                            Add recurring
                        </Button>
                    }
                />
            </div>

            {rules.length === 0 ? (
                <p className="rounded-md border py-10 text-center text-sm text-muted-foreground">
                    No recurring expenses yet.
                </p>
            ) : (
                <ul className="divide-y rounded-md border">
                    {rules.map((rule) => (
                        <RecurringRow key={rule.id} rule={rule} />
                    ))}
                </ul>
            )}
        </div>
    )
}

function RecurringRow({ rule }: { rule: RecurringView }) {
    const { money } = useMoney()
    const [isPending, startTransition] = useTransition()

    const toggle = () =>
        startTransition(async () => {
            const result = await setRecurringActive(rule.id, !rule.isActive)
            if (!result.success) toast.error(result.error)
        })

    return (
        <li
            className={cn(
                "flex items-center gap-3 p-3",
                !rule.isActive && "opacity-60"
            )}
        >
            <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{rule.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                    {rule.frequency === "WEEKLY" ? "Weekly" : "Monthly"} ·{" "}
                    {rule.isActive
                        ? `next ${format(new Date(rule.nextRun), "MMM d, yyyy")}`
                        : "paused"}
                    {rule.categoryName && ` · ${rule.categoryName}`}
                    {` · ${rule.transactionType === "CASH" ? "Cash" : "Online"}`}
                </p>
            </div>
            <span className="shrink-0 font-semibold">
                {money(rule.amount)}
            </span>
            <Button
                variant="ghost"
                size="icon"
                disabled={isPending}
                onClick={toggle}
                aria-label={rule.isActive ? "Pause" : "Resume"}
            >
                {rule.isActive ? (
                    <Pause className="h-4 w-4" />
                ) : (
                    <Play className="h-4 w-4" />
                )}
            </Button>
            <RecurringFormDialog
                rule={rule}
                trigger={
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit recurring expense"
                    >
                        <Pencil className="h-4 w-4" />
                    </Button>
                }
            />
            <ConfirmDeleteDialog
                label="recurring expense"
                description={`${rule.title}, ${money(rule.amount)}. Expenses already added are kept.`}
                onConfirm={() => deleteRecurring(rule.id)}
            />
        </li>
    )
}
