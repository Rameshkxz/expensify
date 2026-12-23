// Runnable self-check: `npx tsx lib/expenses/page-size.check.ts`
import assert from "node:assert/strict"
import { nextScrollSize, parsePageSize } from "./page-size"

assert.equal(parsePageSize("50"), 50)
assert.equal(parsePageSize("500"), 500)
for (const bad of [undefined, "", "0", "-20", "25", "510", "1e9", "abc"])
    assert.equal(parsePageSize(bad), 20)

assert.equal(nextScrollSize(1, 20, 74), 40)
assert.equal(nextScrollSize(1, 80, 74), null)
assert.equal(nextScrollSize(1, 20, 20), null)
assert.equal(nextScrollSize(1, 490, 900), 500)
assert.equal(nextScrollSize(1, 500, 900), null)
assert.equal(nextScrollSize(4, 20, 74), 100)

console.log("page-size.check: all passed")
