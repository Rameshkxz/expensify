// Shared bits of the import preview: row shape, tab filter, section labels.
import type { ImportSection, PreviewItem } from "@/lib/user/import"

export type Row = PreviewItem & { section: ImportSection }
export type Filter = ImportSection | "all"

// table order + tab order
export const SECTIONS: { key: ImportSection; label: string; plural: string }[] = [
    { key: "expenses", label: "Expense", plural: "Expenses" },
    { key: "incomes", label: "Income", plural: "Income" },
    { key: "categories", label: "Category", plural: "Categories" },
    { key: "budgets", label: "Budget", plural: "Budgets" },
    { key: "recurring", label: "Recurring", plural: "Recurring" },
    { key: "debts", label: "Debt", plural: "Debts" },
]

export const SECTION_LABEL = Object.fromEntries(
    SECTIONS.map((s) => [s.key, s.label])
) as Record<ImportSection, string>

// sections whose rows carry a category
export const CATEGORIZED = new Set<ImportSection>(["expenses", "recurring"])
