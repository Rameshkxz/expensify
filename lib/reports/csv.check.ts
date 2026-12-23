// Runnable self-check: `npx tsx lib/reports/csv.check.ts`
import assert from "node:assert/strict"
import { toCsv } from "./csv"
import { parseHiddenColumns } from "./columns"

const row = {
    date: "9/25/2026",
    time: "10:00 AM",
    category: "Food",
    title: 'Momo, "big" plate',
    paymentType: "CASH",
    amount: 250.5,
    note: "=SUM(A1)",
}

const lines = toCsv([row], 250.5).split("\r\n")
assert.equal(lines[0], "Date,Time,Category,Title,Payment,Amount,Note")
assert.equal(
    lines[1],
    `9/25/2026,10:00 AM,Food,"Momo, ""big"" plate",CASH,250.5,'=SUM(A1)`
)
assert.equal(lines[2], ",,,,Total,250.5,")
// negative numbers stay numbers
assert.equal(
    toCsv([{ ...row, amount: -5 }], -5)
        .split("\r\n")[1]
        .split(",")
        .at(-2),
    "-5"
)


// hidden columns: gone from header, rows and footer; "Total" moves over
const trimmed = toCsv([row], 250.5, ["Payment", "Note", "Time"]).split("\r\n")
assert.equal(trimmed[0], "Date,Category,Title,Amount")
assert.equal(trimmed[1], `9/25/2026,Food,"Momo, ""big"" plate",250.5`)
assert.equal(trimmed[2], ",,Total,250.5")
assert.deepEqual(parseHiddenColumns("Note,Amount,bogus,Date"), ["Note", "Date"])

console.log("csv ok")
