// Runnable self-check: `npx tsx lib/user/import.check.ts`
import assert from "node:assert/strict"
import {
    applyRemovals,
    exportFileSchema,
    planImport,
    type ImportContext,
} from "./import"

const U = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`

// shaped like a real export (Decimal as strings, dates as ISO, extra userId)
const file = exportFileSchema.parse({
    exportedAt: "2026-09-27T00:00:00.000Z",
    user: { username: "a" },
    categories: [
        { id: U(1), name: "Food", color: null, isActive: true, userId: U(99) },
        { id: U(2), name: "Travel", isActive: true },
        { id: U(3), name: "Rent", isActive: false },
    ],
    expenses: [
        { id: U(10), title: "Momo", amount: "250.50", description: "lunch", expense_date: "2026-09-01T06:00:00.000Z", transaction_type: "CASH", categoryId: U(1), isDeleted: false },
        { id: U(11), title: "Bus", amount: "40", description: "", expense_date: "2026-09-02T06:00:00.000Z", transaction_type: "ONLINE", categoryId: U(2) },
        { id: U(12), title: "Old", amount: "5.00", description: "x", expense_date: "2026-09-03T06:00:00.000Z", transaction_type: "CASH", categoryId: null },
    ],
    budgets: [
        { id: U(20), amount: "1000.00", categoryId: null },
        { id: U(21), amount: "500.00", categoryId: U(1) },
        { id: U(22), amount: "300.00", categoryId: U(2) },
    ],
    debts: [
        {
            id: U(30), direction: "LENT", counterparty: "Ram", principal: "5000.00",
            monthly_rate: "2.00", start_date: "2026-01-01T00:00:00.000Z",
            payments: [{ id: U(31), amount: "100.00", paid_on: "2026-02-01T00:00:00.000Z" }],
        },
    ],
})
assert.equal(file.expenses[0].amount, "250.50")
assert.equal(file.incomes.length, 0) // missing sections default to []
assert.ok(!("userId" in file.categories[0])) // foreign owner stripped

let n = 0
const ctx: ImportContext = {
    userId: "me",
    ownIds: new Set([U(12)]), // this expense is already in the account
    takenIds: new Set([U(11), U(31)]), // other accounts use these ids
    categoryIdByName: new Map([["food", "my-food"]]), // "Food" exists already
    budgetKeys: new Set(["overall"]),
    newId: () => `new-${++n}`,
}
const { rows, summary } = planImport(file, ctx)

// categories: Food matched by name (case-insensitive), others inserted
assert.deepEqual(rows.categories.map((c) => c.name), ["Travel", "Rent"])
assert.deepEqual(summary.categories, { added: 2, skipped: 1 })
assert.ok(rows.categories.every((c) => c.userId === "me"))

// expenses: own id skipped, taken id remapped, category ids remapped
assert.deepEqual(summary.expenses, { added: 2, skipped: 1 })
const [momo, bus] = rows.expenses
assert.equal(momo.id, U(10))
assert.equal(momo.categoryId, "my-food")
assert.match(bus.id, /^new-/)
assert.equal(bus.categoryId, U(2))

// budgets: overall already exists, Food budget maps to the existing category
assert.deepEqual(summary.budgets, { added: 2, skipped: 1 })
assert.equal(rows.budgets[0].categoryId, "my-food")

// debts: payment id taken -> remapped, still points at the imported debt
assert.equal(rows.payments[0].debtId, U(30))
assert.match(rows.payments[0].id, /^new-/)

// importing again once everything is in the account adds nothing
const again = planImport(file, {
    ...ctx,
    ownIds: new Set([U(1), U(2), U(3), U(10), U(11), U(12), U(20), U(21), U(22), U(30)]),
    takenIds: new Set(),
    budgetKeys: new Set(["overall", "my-food", U(2)]),
})
for (const [key, s] of Object.entries(again.summary)) {
    assert.equal(s.added, 0, `${key} re-imported`)
}

// preview lists exactly what gets added, by FILE id
assert.deepEqual(
    planImport(file, ctx).preview.expenses.map((p) => p.id),
    [U(10), U(11)]
)

// deleted in the preview: expense dropped, debt dropped with its payments,
// deleted category -> its expenses become Uncategorized, its budget skipped
const trimmed = planImport(file, {
    ...ctx,
    budgetKeys: new Set(),
    exclude: new Set([U(10), U(30), U(2)]),
})
assert.deepEqual(trimmed.rows.expenses.map((e) => e.title), ["Bus"])
assert.equal(trimmed.rows.expenses[0].categoryId, null)
assert.equal(trimmed.preview.expenses[0].category, null)
assert.ok(!trimmed.preview.budgets.some((b) => b.categoryId === U(2)))
assert.equal(trimmed.rows.debts.length, 0)
assert.equal(trimmed.rows.payments.length, 0)
assert.deepEqual(trimmed.rows.categories.map((c) => c.name), ["Rent"])
assert.deepEqual(trimmed.summary.expenses, { added: 1, skipped: 2 })

// the browser-side removal (no server round trip) matches a fresh server plan
const removed = new Set([U(10), U(30), U(2)])
assert.deepEqual(
    applyRemovals(planImport(file, { ...ctx, budgetKeys: new Set() }).preview, removed),
    trimmed.preview
)

// bad input is rejected, not partially imported
assert.equal(
    exportFileSchema.safeParse({ expenses: [{ id: "nope" }] }).success,
    false
)
assert.equal(
    exportFileSchema.safeParse({
        budgets: [{ id: U(40), amount: "-5", categoryId: null }],
    }).success,
    false
)

console.log("import.check: all passed")
