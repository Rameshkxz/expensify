// Runnable self-check: `npx tsx lib/helpers/page-numbers.check.ts`
import assert from "node:assert/strict"
import { pageNumbers } from "./page-numbers"

assert.deepEqual(pageNumbers(1, 0), [])
assert.deepEqual(pageNumbers(1, 1), [1])
assert.deepEqual(pageNumbers(1, 1441), [1, 2, "…", 1441])
assert.deepEqual(pageNumbers(5, 9), [1, "…", 4, 5, 6, "…", 9])
assert.deepEqual(pageNumbers(4, 7), [1, 2, 3, 4, 5, 6, 7])
assert.deepEqual(pageNumbers(9, 9), [1, "…", 8, 9])

console.log("page-numbers.check: all passed")
