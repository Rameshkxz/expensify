"use client"
// Last step of /welcome: an optional overall monthly budget, then into the app.
import { useState, useTransition } from "react"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import FieldError from "@/components/shared/field-error"
import { setBudget } from "@/actions/budget"
import { finishOnboarding } from "@/actions/user/onboarding"
import { useMoney } from "@/components/shared/currency-provider"

export function FinishStep() {
    const { symbol } = useMoney()
    const [amount, setAmount] = useState("")
    const [error, setError] = useState<string>()
    const [isPending, startTransition] = useTransition()

    function finish() {
        setError(undefined)
        startTransition(async () => {
            if (amount.trim()) {
                const result = await setBudget({
                    categoryId: null,
                    amount: Number(amount),
                })
                if (!result.success) return setError(result.error)
            }
            await finishOnboarding() // redirects to the dashboard
        })
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Monthly budget</CardTitle>
                <CardDescription>
                    Optional. You&apos;ll get an alert when this month&apos;s
                    spending gets close to it. You can set one later in Budgets.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="space-y-1.5">
                    <Label htmlFor="welcome-budget">Limit ({symbol})</Label>
                    <Input
                        id="welcome-budget"
                        inputMode="decimal"
                        placeholder="Leave empty to skip"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        disabled={isPending}
                        className="w-64"
                    />
                    <FieldError message={error} />
                </div>
                <Button onClick={finish} disabled={isPending} className="w-full">
                    {isPending ? "Saving..." : "Start tracking"}
                </Button>
            </CardContent>
        </Card>
    )
}
