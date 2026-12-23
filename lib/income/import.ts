// Income CSV import: Date, Source, Received via, Amount, Note (the columns the
// old income CSV export wrote; order doesn't matter, headers are matched by
// name). Pure: parsing + validation only; actions/income.ts does the DB write.
import { tz } from "@date-fns/tz"
import { format, isValid, parse } from "date-fns"
import { parseCsv } from "@/lib/reports/csv"
import { incomeSchema, type IncomeFormData } from "@/schemas/income"

export const MAX_INCOME_ROWS = 5000

// yyyy-MM-dd from our export; M/d/yyyy after Excel re-saves it
const DATE_FORMATS = ["yyyy-MM-dd", "M/d/yyyy"]

type Parsed = { rows: IncomeFormData[] } | { error: string }

/** Every row must be valid, or nothing is imported (error names the line). */
export function parseIncomeCsv(text: string, timeZone: string): Parsed {
    const [header = [], ...lines] = parseCsv(text)
    const col = (name: string) =>
        header.findIndex((h) => h.trim().toLowerCase() === name)
    const at = {
        date: col("date"),
        source: col("source"),
        via: col("received via"),
        amount: col("amount"),
        note: col("note"),
    }
    if (at.date < 0 || at.source < 0 || at.amount < 0) {
        return { error: "CSV needs Date, Source and Amount columns." }
    }

    const rows: IncomeFormData[] = []
    for (const [i, line] of lines.entries()) {
        const get = (c: number) => (c < 0 ? "" : (line[c] ?? "").trim())
        // blank lines and the export's "Total" footer have no date
        if (!get(at.date)) continue
        const lineNo = i + 2

        const receivedOn = DATE_FORMATS.map((f) =>
            parse(get(at.date), f, new Date(), { in: tz(timeZone) })
        ).find(isValid)
        if (!receivedOn) {
            return { error: `Line ${lineNo}: date must look like 2026-08-31.` }
        }
        const via = get(at.via).toUpperCase()
        const parsed = incomeSchema.safeParse({
            source: get(at.source),
            amount: get(at.amount).replace(/,/g, ""),
            receivedOn: new Date(receivedOn.getTime()),
            transactionType: via === "CASH" ? "CASH" : "ONLINE",
            note: get(at.note) || undefined,
        })
        if (!parsed.success) {
            return { error: `Line ${lineNo}: ${parsed.error.issues[0].message}` }
        }
        rows.push(parsed.data)
        if (rows.length > MAX_INCOME_ROWS) {
            return { error: `Too many rows (max ${MAX_INCOME_ROWS}).` }
        }
    }
    if (rows.length === 0) return { error: "No income rows in that file." }
    return { rows }
}

type IncomeKeyFields = { receivedOn: Date; source: string; amount: number }

/**
 * Drops rows already in the account: same calendar day (in the user's zone),
 * source and amount. Re-importing a file is then a no-op.
 * ponytail: two real incomes matching on all three collapse to one; add a
 * preview/confirm step if that turns out to matter.
 */
export function withoutExisting<T extends IncomeKeyFields>(
    rows: T[],
    existing: IncomeKeyFields[],
    timeZone: string
): T[] {
    const key = (r: IncomeKeyFields) =>
        [
            format(r.receivedOn, "yyyy-MM-dd", { in: tz(timeZone) }),
            r.source.trim().toLowerCase(),
            r.amount.toFixed(2),
        ].join("|")
    const seen = new Set(existing.map(key))
    return rows.filter((r) => !seen.has(key(r)))
}
