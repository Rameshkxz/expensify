// Period filter for the expenses table, evaluated on the server in the
// user's timezone. A period is "all", a number of days back ("7" = today +
// 6 days before), or a calendar month ("2026-09").
import { format } from "date-fns"
import {
    lastDaysRange,
    monthRangeOf,
    type DateRange,
} from "@/lib/dates/ranges"

export const DAY_PERIODS = [
    { value: "all", label: "All time" },
    { value: "1", label: "Today" },
    { value: "7", label: "Last 7 days" },
    { value: "15", label: "Last 15 days" },
    { value: "30", label: "Last 30 days" },
]

const isMonth = (period: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(period)

export const isPeriod = (period: string) =>
    isMonth(period) || DAY_PERIODS.some((p) => p.value === period)

// no "Z": parsed as local midnight, so the label never slips a month
export const monthLabel = (key: string) =>
    format(new Date(`${key}-01T00:00`), "MMMM yyyy")

/** The UTC range a period covers for this timezone; null = no limit. */
export function periodRange(
    period: string,
    timeZone: string,
    now = new Date()
): DateRange | null {
    if (period === "all") return null
    if (isMonth(period)) {
        const [y, m] = period.split("-").map(Number)
        return monthRangeOf(timeZone, y, m)
    }
    return lastDaysRange(timeZone, Number(period), now)
}

/** The current month plus every month that has an expense, newest first. */
export function monthOptions(keys: string[], currentKey: string) {
    return [...new Set([currentKey, ...keys])]
        .sort()
        .reverse()
        .map((key) => ({
            value: key,
            label: key === currentKey ? "This month" : monthLabel(key),
        }))
}

export function emptyMessage(period: string) {
    if (period === "all") return "No expenses yet."
    if (isMonth(period)) return `No expenses in ${monthLabel(period)}.`
    if (period === "1") return "No expenses today."
    return `No expenses in the last ${period} days.`
}
