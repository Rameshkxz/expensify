"use client"
// The signed-in user's currency, for anything under the dashboard layout.
import { createContext, useContext } from "react"
import { CURRENCIES, formatMoney, type Currency } from "@/lib/money"

const CurrencyContext = createContext<Currency>("NPR")

export function CurrencyProvider({
    currency,
    children,
}: {
    currency: Currency
    children: React.ReactNode
}) {
    return <CurrencyContext value={currency}>{children}</CurrencyContext>
}

/** `money(1234.5)` → "Rs. 1,234.50", plus the currency's symbol/decimals. */
export function useMoney() {
    const currency = useContext(CurrencyContext)
    return {
        currency,
        ...CURRENCIES[currency],
        money: (amount: number) => formatMoney(amount, currency),
    }
}

/** For places a hook can't go, e.g. table cell renderers. */
export function Money({ amount }: { amount: number }) {
    return useMoney().money(amount)
}
