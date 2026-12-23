// Runnable self-check: `npx tsx lib/recurring/schedule.check.ts`
import assert from "node:assert/strict"
import { nextRunIndex, occurrence } from "./schedule"

const NPT = "Asia/Kathmandu"
const iso = (d: Date) => d.toISOString()

// Jan 31 00:00 NPT, monthly: clamps to Feb 28 but returns to Mar 31 (no drift)
const jan31 = new Date("2026-01-30T18:15:00Z")
assert.equal(iso(occurrence(jan31, 1, "MONTHLY", NPT)), "2026-02-27T18:15:00.000Z")
assert.equal(iso(occurrence(jan31, 2, "MONTHLY", NPT)), "2026-03-30T18:15:00.000Z")

// weekly
assert.equal(iso(occurrence(jan31, 1, "WEEKLY", NPT)), "2026-02-06T18:15:00.000Z")

// due counting: start itself is due at its own instant
assert.equal(nextRunIndex(jan31, 0, "MONTHLY", NPT, jan31), 1)
assert.equal(nextRunIndex(jan31, 0, "MONTHLY", NPT, new Date("2026-01-30T18:14:00Z")), 0)
// by Apr 15: Jan, Feb, Mar posted → next is index 3
assert.equal(nextRunIndex(jan31, 0, "MONTHLY", NPT, new Date("2026-04-15T00:00:00Z")), 3)
// already caught up stays put
assert.equal(nextRunIndex(jan31, 3, "MONTHLY", NPT, new Date("2026-04-15T00:00:00Z")), 3)

console.log("schedule: ok")
