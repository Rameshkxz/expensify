// When a recurring expense falls due. Occurrence n = start + n periods,
// computed in the user's timezone so "the 31st" stays the 31st where it can.
import { tz } from "@date-fns/tz"
import { addMonths, addWeeks } from "date-fns"

export type Frequency = "WEEKLY" | "MONTHLY"

// most expenses one rule posts per page load; the next load posts the rest
export const MAX_CATCH_UP = 60

export function occurrence(
    start: Date,
    n: number,
    frequency: Frequency,
    timeZone: string
): Date {
    const add = frequency === "WEEKLY" ? addWeeks : addMonths
    return new Date(add(start, n, { in: tz(timeZone) }).getTime())
}

/** First occurrence index >= `from` that is still in the future. */
export function nextRunIndex(
    start: Date,
    from: number,
    frequency: Frequency,
    timeZone: string,
    now = new Date()
): number {
    let n = from
    while (occurrence(start, n, frequency, timeZone) <= now) n++
    return n
}
