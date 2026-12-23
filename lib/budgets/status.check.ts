// Runnable self-check: `npx tsx lib/budgets/status.check.ts`
import assert from "node:assert/strict"
import { budgetStatus } from "./status"

assert.equal(budgetStatus(0, 1000).level, "ok")
assert.equal(budgetStatus(799.99, 1000).level, "ok")
assert.equal(budgetStatus(800, 1000).level, "warn")
assert.equal(budgetStatus(1000, 1000).level, "warn") // exactly used up
assert.equal(budgetStatus(1000.01, 1000).level, "over")

assert.equal(budgetStatus(1500, 1000).percent, 100) // bar never overflows
assert.equal(budgetStatus(1500, 1000).remaining, -500)
assert.equal(budgetStatus(0.1 + 0.2, 1).remaining, 0.7) // no float drift

console.log("budget status: all checks passed")
