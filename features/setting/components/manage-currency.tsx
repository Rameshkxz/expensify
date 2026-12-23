"use client"
// Settings card: the one currency this user's amounts are in.
import { useTransition } from "react"
import { toast } from "sonner"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { setMyCurrency } from "@/actions/user/currency"
import { CURRENCIES, type Currency } from "@/lib/money"
import { useMoney } from "@/components/shared/currency-provider"

const ITEMS = Object.entries(CURRENCIES).map(([value, c]) => ({
    value,
    label: `${c.name} (${c.symbol})`,
}))

export function ManageCurrency() {
    const { currency } = useMoney()
    const [isPending, startTransition] = useTransition()

    function save(next: Currency) {
        startTransition(async () => {
            const result = await setMyCurrency(next)
            if (!result.success) {
                toast.error(result.error ?? "Could not save currency.")
                return
            }
            toast.success(`Currency set to ${CURRENCIES[next].name}.`)
        })
    }

    return (
        <Card id="currency" className="scroll-mt-20">
            <CardHeader>
                <CardTitle>Currency</CardTitle>
                <CardDescription>
                    All your amounts are shown in this currency. Changing it
                    relabels existing amounts; it doesn&apos;t convert them.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Select
                    items={ITEMS}
                    value={currency}
                    onValueChange={(v) => v && v !== currency && save(v as Currency)}
                    disabled={isPending}
                >
                    <SelectTrigger className="w-64">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {ITEMS.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                                {item.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </CardContent>
        </Card>
    )
}
