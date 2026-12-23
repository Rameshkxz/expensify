// How far through a budget someone is. Warn at 80%, over past 100%.
export type BudgetLevel = "ok" | "warn" | "over"

export const WARN_AT = 0.8

export function budgetStatus(spent: number, limit: number) {
    const ratio = limit > 0 ? spent / limit : 0
    const level: BudgetLevel =
        spent > limit ? "over" : ratio >= WARN_AT ? "warn" : "ok"
    return {
        level,
        // for the progress bar; the text shows the real overspend
        percent: Math.min(Math.round(ratio * 100), 100),
        remaining: Math.round((limit - spent) * 100) / 100,
    }
}
