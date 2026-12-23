// Runnable self-check: `npx tsx lib/income/import.check.ts`
import assert from "node:assert/strict"
import { rowsToCsv } from "../reports/csv"
import { parseIncomeCsv, withoutExisting } from "./import"

// round-trips what the old income CSV export wrote
const csv = rowsToCsv([
    ["Date", "Source", "Received via", "Amount", "Note"],
    ["2026-08-01", 'Freelance, "Acme"', "CASH", 1500.5, "=risky"],
    ["2026-08-15", "Salary", "ONLINE", 50000, ""],
    ["", "", "Total", 51500.5, ""],
])
const ok = parseIncomeCsv(csv, "Asia/Kathmandu")
assert.ok("rows" in ok)
assert.equal(ok.rows.length, 2)
assert.equal(ok.rows[0].source, 'Freelance, "Acme"')
assert.equal(ok.rows[0].amount, 1500.5)
assert.equal(ok.rows[0].transactionType, "CASH")
assert.equal(ok.rows[0].note, "=risky")
// midnight in the user's zone (UTC+5:45)
assert.equal(ok.rows[0].receivedOn.toISOString(), "2026-07-31T18:15:00.000Z")
assert.equal(ok.rows[1].note, undefined)

// Excel-style date, missing optional columns, reordered headers
const excel = parseIncomeCsv("amount,SOURCE,date\r\n200,Gift,8/3/2026\r\n", "UTC")
assert.ok("rows" in excel)
assert.equal(excel.rows[0].transactionType, "ONLINE")
assert.equal(excel.rows[0].receivedOn.toISOString(), "2026-08-03T00:00:00.000Z")

// all-or-nothing, with the line number
const bad = parseIncomeCsv("Date,Source,Amount\n2026-08-01,Gift,-5\n", "UTC")
assert.ok("error" in bad && bad.error.startsWith("Line 2:"))
assert.ok("error" in parseIncomeCsv("Date,Source,Amount\n31/08/2026,Gift,5\n", "UTC"))
assert.ok("error" in parseIncomeCsv("Title,Amount\nx,5\n", "UTC"))
assert.ok("error" in parseIncomeCsv("Date,Source,Amount\n", "UTC"))

console.log("income import: ok")

// re-import skips rows already there (day in user's zone, any time of day)
const zone = "Asia/Kathmandu"
const existing = [
    // added via the form at 3pm local on Aug 15
    { receivedOn: new Date("2026-08-15T09:15:00Z"), source: "salary ", amount: 50000 },
]
assert.ok("rows" in ok)
const fresh = withoutExisting(ok.rows, existing, zone)
assert.deepEqual(fresh.map((r) => r.source), ['Freelance, "Acme"'])
assert.equal(withoutExisting(ok.rows, ok.rows, zone).length, 0)
console.log("income dedupe: ok")
