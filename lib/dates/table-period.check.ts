// Runnable self-check: `npx tsx lib/dates/table-period.check.ts`
import assert from "node:assert/strict"
import { emptyMessage, isPeriod, monthOptions, periodRange } from "./table-period"

const NPT = "Asia/Kathmandu" // UTC+5:45
const now = new Date("2026-09-24T04:00:00Z") // Sep 24, 09:45 NPT
const iso = (r: { start: Date; end: Date } | null) =>
    r && [r.start.toISOString(), r.end.toISOString()]

assert.equal(periodRange("all", NPT, now), null)
// a month = local midnight to local midnight
assert.deepEqual(iso(periodRange("2026-09", NPT, now)), [
    "2026-08-31T18:15:00.000Z",
    "2026-09-30T18:15:00.000Z",
])
// "today" and "last 7 days" end at the end of today, in the timezone
assert.deepEqual(iso(periodRange("1", NPT, now)), [
    "2026-09-23T18:15:00.000Z",
    "2026-09-24T18:15:00.000Z",
])
assert.deepEqual(iso(periodRange("7", NPT, now)), [
    "2026-09-17T18:15:00.000Z",
    "2026-09-24T18:15:00.000Z",
])

assert.ok(isPeriod("2026-09") && isPeriod("7") && isPeriod("all"))
assert.ok(!isPeriod("2026-13") && !isPeriod("8") && !isPeriod("x"))

// current month always offered, duplicates collapsed, newest first
assert.deepEqual(monthOptions(["2026-07", "2025-12", "2026-07"], "2026-09"), [
    { value: "2026-09", label: "This month" },
    { value: "2026-07", label: "July 2026" },
    { value: "2025-12", label: "December 2025" },
])

assert.equal(emptyMessage("2026-08"), "No expenses in August 2026.")
assert.equal(emptyMessage("7"), "No expenses in the last 7 days.")

console.log("table-period: all checks passed")
