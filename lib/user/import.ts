// Import (merge) a file made by "Export data" into the current user's account.
// Pure: validation + planning only; actions/user/import.ts does the DB work.
//
// Rows keep their original ids so re-importing the same file is a no-op:
// - id already in this account     -> skipped (already there)
// - id used by another account     -> inserted under a fresh id
// - categories also match by name  -> reuse the user's existing category
import * as z from "zod"

// DECIMAL(12,2) / DECIMAL(5,2); Prisma returns these as strings in the export
const decimal = (intDigits: number) =>
    z
        .union([z.string(), z.number()])
        .transform(String)
        .refine((v) => new RegExp(`^\\d{1,${intDigits}}(\\.\\d{1,2})?$`).test(v), {
            message: "Invalid amount",
        })

const id = z.uuid()
const date = z.coerce.date()
const text = (max: number) => z.string().max(max)
const txType = z.enum(["CASH", "ONLINE"])
const rows = <T extends z.ZodType>(row: T) => z.array(row).max(50_000).default([])

// created_at missing -> DB default; unknown fields (userId...) are dropped
const stamps = { created_at: date.optional(), updated_at: date.nullish() }

export const exportFileSchema = z.object({
    categories: rows(
        z.object({
            id,
            name: text(50).trim().min(1),
            color: text(50).nullish(),
            isActive: z.boolean().default(true),
            ...stamps,
        })
    ),
    expenses: rows(
        z.object({
            id,
            title: text(200),
            amount: decimal(10),
            description: text(2000),
            expense_date: date,
            transaction_type: txType,
            categoryId: id.nullish(),
            isDeleted: z.boolean().default(false),
            ...stamps,
        })
    ),
    incomes: rows(
        z.object({
            id,
            source: text(200),
            amount: decimal(10),
            received_on: date,
            transaction_type: txType,
            note: text(2000).nullish(),
            ...stamps,
        })
    ),
    budgets: rows(
        z.object({
            id,
            amount: decimal(10),
            categoryId: id.nullish(),
            ...stamps,
        })
    ),
    recurring: rows(
        z.object({
            id,
            title: text(200),
            amount: decimal(10),
            description: text(2000),
            transaction_type: txType,
            frequency: z.enum(["WEEKLY", "MONTHLY"]),
            start_date: date,
            runs: z.number().int().min(0).default(0),
            isActive: z.boolean().default(true),
            categoryId: id.nullish(),
            ...stamps,
        })
    ),
    debts: rows(
        z.object({
            id,
            direction: z.enum(["BORROWED", "LENT"]),
            counterparty: text(200),
            principal: decimal(10),
            // older exports have none -> DB default (NPR)
            currency: z.enum(["NPR", "JPY"]).optional(),
            monthly_rate: decimal(3),
            start_date: date,
            note: text(2000).nullish(),
            ...stamps,
            payments: rows(
                z.object({
                    id,
                    amount: decimal(10),
                    paid_on: date,
                    note: text(2000).nullish(),
                    created_at: date.optional(),
                })
            ),
        })
    ),
})

export type ExportFile = z.infer<typeof exportFileSchema>

export type ImportContext = {
    userId: string
    // ids from the file that already exist, by owner
    ownIds: Set<string>
    takenIds: Set<string>
    // the user's existing categories, lowercased name -> id
    categoryIdByName: Map<string, string>
    // the user's existing budgets: category id, or "overall"
    budgetKeys: Set<string>
    // file ids the user deleted from the preview (a debt takes its payments)
    exclude?: Set<string>
    newId: () => string
}

export const IMPORT_SECTIONS = [
    "categories",
    "expenses",
    "incomes",
    "budgets",
    "recurring",
    "debts",
] as const
export type ImportSection = (typeof IMPORT_SECTIONS)[number]

export type ImportSummary = Record<
    ImportSection,
    { added: number; skipped: number }
>

// One row that would be added, for the preview. Ids are the FILE's ids;
// categoryId lets the preview show "Uncategorized" / drop a budget when that
// category is removed, without asking the server again.
export type PreviewItem = {
    id: string
    label: string
    detail: string
    category: string | null
    categoryId: string | null
    amount: string | null
    date: Date | null
}
export type ImportPreview = Record<ImportSection, PreviewItem[]>

export function planImport(file: ExportFile, ctx: ImportContext) {
    const { userId, ownIds, takenIds } = ctx
    const exclude = ctx.exclude ?? new Set<string>()
    const idFor = (old: string) => (takenIds.has(old) ? ctx.newId() : old)
    const summary = {} as ImportSummary
    const preview = {} as ImportPreview
    const done = (key: ImportSection, items: PreviewItem[], total: number) => {
        preview[key] = items
        summary[key] = { added: items.length, skipped: total - items.length }
    }

    // categories: old id -> id to use in this account
    const categoryMap = new Map<string, string>()
    const byName = new Map(ctx.categoryIdByName)
    const categories = []
    const categoryItems: PreviewItem[] = []
    for (const { id: old, ...c } of file.categories) {
        const existing = ownIds.has(old) ? old : byName.get(c.name.toLowerCase())
        if (existing) {
            categoryMap.set(old, existing)
            continue
        }
        // deleted from the preview: its rows become Uncategorized
        if (exclude.has(old)) continue
        const newId = idFor(old)
        categoryMap.set(old, newId)
        byName.set(c.name.toLowerCase(), newId)
        categories.push({ ...c, id: newId, userId })
        categoryItems.push(item(old, c.name, "New category"))
    }
    done("categories", categoryItems, file.categories.length)
    const cat = (old: string | null | undefined) =>
        (old && categoryMap.get(old)) ?? null
    const fileCategoryName = new Map(file.categories.map((c) => [c.id, c.name]))
    // preview fields for a row's category (null = Uncategorized)
    const catFields = (old: string | null | undefined) =>
        old && cat(old)
            ? { category: fileCategoryName.get(old) ?? null, categoryId: old }
            : { category: null, categoryId: null }

    const fresh = <T extends { id: string }>(list: T[]) =>
        list.filter((r) => !ownIds.has(r.id) && !exclude.has(r.id))

    const expensesIn = fresh(file.expenses)
    const expenses = expensesIn.map((e) => ({
        ...e,
        id: idFor(e.id),
        categoryId: cat(e.categoryId),
        userId,
    }))
    done(
        "expenses",
        expensesIn.map((e) => ({
            ...item(
                e.id,
                e.title,
                e.isDeleted ? `${e.transaction_type} · deleted` : e.transaction_type,
                e.amount,
                e.expense_date
            ),
            ...catFields(e.categoryId),
        })),
        file.expenses.length
    )

    const incomesIn = fresh(file.incomes)
    const incomes = incomesIn.map((i) => ({ ...i, id: idFor(i.id), userId }))
    done(
        "incomes",
        incomesIn.map((i) =>
            item(i.id, i.source, i.transaction_type, i.amount, i.received_on)
        ),
        file.incomes.length
    )

    // one budget per category (and one overall) per user
    const budgetKeys = new Set(ctx.budgetKeys)
    const budgets = []
    const budgetItems: PreviewItem[] = []
    for (const b of fresh(file.budgets)) {
        const categoryId = cat(b.categoryId)
        // its category wasn't imported: don't turn it into an overall budget
        if (b.categoryId && !categoryId) continue
        const key = categoryId ?? "overall"
        if (budgetKeys.has(key)) continue
        budgetKeys.add(key)
        budgets.push({ ...b, id: idFor(b.id), categoryId, userId })
        const fields = catFields(b.categoryId)
        budgetItems.push({
            ...item(b.id, fields.category ?? "Overall", "Monthly limit", b.amount),
            ...fields,
        })
    }
    done("budgets", budgetItems, file.budgets.length)

    const recurringIn = fresh(file.recurring)
    const recurring = recurringIn.map((r) => ({
        ...r,
        id: idFor(r.id),
        categoryId: cat(r.categoryId),
        userId,
    }))
    done(
        "recurring",
        recurringIn.map((r) => ({
            ...item(
                r.id,
                r.title,
                r.frequency === "WEEKLY" ? "Weekly" : "Monthly",
                r.amount,
                r.start_date
            ),
            ...catFields(r.categoryId),
        })),
        file.recurring.length
    )

    const debtsIn = fresh(file.debts)
    const debts = []
    const payments = []
    for (const { payments: debtPayments, ...d } of debtsIn) {
        const debtId = idFor(d.id)
        debts.push({ ...d, id: debtId, userId })
        for (const p of debtPayments) {
            // a payment id can only be taken if it belongs to someone else
            payments.push({ ...p, id: idFor(p.id), debtId })
        }
    }
    done(
        "debts",
        debtsIn.map((d) =>
            item(
                d.id,
                d.counterparty,
                `${d.direction === "LENT" ? "Lent" : "Borrowed"} · ${d.payments.length} payment${d.payments.length === 1 ? "" : "s"}`,
                d.principal,
                d.start_date
            )
        ),
        file.debts.length
    )

    return {
        rows: {
            categories,
            expenses,
            incomes,
            budgets,
            recurring,
            debts,
            payments,
        },
        summary,
        preview,
    }
}

/**
 * The preview after the user removed `removed` (file ids), computed in the
 * browser. Mirrors planImport's rules: a removed category's rows become
 * Uncategorized and its budget is dropped (import.check keeps them in sync).
 */
export function applyRemovals(
    preview: ImportPreview,
    removed: Set<string>
): ImportPreview {
    const gone = (c: string | null) => c !== null && removed.has(c)
    const out = {} as ImportPreview
    for (const [section, items] of Object.entries(preview) as [
        ImportSection,
        PreviewItem[],
    ][]) {
        out[section] = items
            .filter((i) => !removed.has(i.id))
            .filter((i) => !(section === "budgets" && gone(i.categoryId)))
            .map((i) =>
                gone(i.categoryId)
                    ? { ...i, category: null, categoryId: null }
                    : i
            )
    }
    return out
}

// a preview row with no category (spread catFields() over it for one)
function item(
    id: string,
    label: string,
    detail: string,
    amount: string | null = null,
    date: Date | null = null
): PreviewItem {
    return { id, label, detail, category: null, categoryId: null, amount, date }
}

/** Every id in the file, to look up which already exist. */
export function fileIds(file: ExportFile): string[] {
    return [
        ...file.categories,
        ...file.expenses,
        ...file.incomes,
        ...file.budgets,
        ...file.recurring,
        ...file.debts,
        ...file.debts.flatMap((d) => d.payments),
    ].map((r) => r.id)
}

/** "Imported 12 expenses, 2 categories." for the toast after an import. */
export function describeImport(summary: ImportSummary): string {
    const added = Object.entries(summary)
        .filter(([, s]) => s.added > 0)
        .map(([key, s]) => `${s.added} ${key}`)
    return added.length ? `Imported ${added.join(", ")}.` : "Nothing new to import."
}
