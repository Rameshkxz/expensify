"use client"
// Set (or change) a monthly limit, overall or for one category.
import { useState } from "react"
import { useMoney } from "@/components/shared/currency-provider"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import AppDialog from "@/components/shared/app-dialog"
import FieldError from "@/components/shared/field-error"
import { budgetSchema } from "@/schemas/budget"
import { setBudget } from "@/actions/budget"
import type { BudgetLine } from "@/lib/budgets/queries"

// Select can't hold null, so the overall budget travels as this value
export const OVERALL = "overall"

type BudgetFormDialogProps = {
    trigger: React.ReactElement
    // what can still get a budget (new budgets only)
    options: { value: string; label: string }[]
    // present = edit mode; target is fixed
    budget?: BudgetLine
}

export function BudgetFormDialog({
    trigger,
    options,
    budget,
}: BudgetFormDialogProps) {
    const { symbol } = useMoney()
    const [open, setOpen] = useState(false)
    const [target, setTarget] = useState("")
    const [amount, setAmount] = useState("")
    const [error, setError] = useState<string>()
    const [saving, setSaving] = useState(false)

    function reset() {
        setTarget(budget ? (budget.categoryId ?? OVERALL) : "")
        setAmount(budget ? String(budget.amount) : "")
        setError(undefined)
    }

    async function save(e: React.FormEvent) {
        e.preventDefault()
        if (!target) return setError("Pick what this budget is for")
        const parsed = budgetSchema.safeParse({
            categoryId: target === OVERALL ? null : target,
            amount,
        })
        if (!parsed.success) return setError(parsed.error.issues[0].message)

        setSaving(true)
        const result = await setBudget(parsed.data)
            .catch(() => ({ success: false as const, error: "Could not reach the server." }))
            .finally(() => setSaving(false))
        if (!result.success) return setError(result.error)
        toast.success(budget ? "Budget updated." : "Budget set.")
        setOpen(false)
    }

    return (
        <AppDialog
            open={open}
            onOpenChange={(next) => {
                if (next) reset()
                setOpen(next)
            }}
            trigger={trigger}
            title={budget ? `Edit ${budget.name} budget` : "Set a budget"}
            description="A monthly limit. It applies to every month until you change it."
        >
            <form className="space-y-4" onSubmit={save}>
                {!budget && (
                    <div className="space-y-1.5">
                        <Label>For</Label>
                        <Select
                            items={options}
                            value={target}
                            onValueChange={(v) => setTarget(v ?? "")}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Choose..." />
                            </SelectTrigger>
                            <SelectContent>
                                {options.map((o) => (
                                    <SelectItem key={o.value} value={o.value}>
                                        {o.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}

                <div className="space-y-1.5">
                    <Label htmlFor="budget-amount">Monthly limit ({symbol})</Label>
                    <Input
                        id="budget-amount"
                        inputMode="decimal"
                        placeholder="15000"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                    />
                </div>

                <FieldError message={error} />

                <Button type="submit" className="w-full" disabled={saving}>
                    {saving ? "Saving..." : budget ? "Save changes" : "Set budget"}
                </Button>
            </form>
        </AppDialog>
    )
}
