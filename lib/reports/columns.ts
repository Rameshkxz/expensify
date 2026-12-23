// Which report columns the user hid. Shared by every PDF and the CSV export;
// S.N., Title and Amount can't be hidden.

export const OPTIONAL_COLUMNS = ["Date", "Time", "Category", "Payment", "Note"]

export const HIDDEN_COLUMNS_COOKIE = "report_hidden_columns"

/** Cookie value → hidden column names (unknown names ignored). */
export function parseHiddenColumns(value: string | undefined): string[] {
    return (value ?? "").split(",").filter((c) => OPTIONAL_COLUMNS.includes(c))
}

/** Drops hidden columns (matched by header label) from a table. */
export function pickColumns<T>(
    head: string[],
    body: T[][],
    hidden: readonly string[]
): { head: string[]; body: T[][] } {
    const keep = head.map((h) => !hidden.includes(h))
    return {
        head: head.filter((_, i) => keep[i]),
        body: body.map((row) => row.filter((_, i) => keep[i])),
    }
}

/** pickColumns, shaped for jspdf-autotable's { head, body }. */
export function pdfTable<T>(
    head: string[],
    body: T[][],
    hidden: readonly string[]
) {
    const t = pickColumns(head, body, hidden)
    return { head: [t.head], body: t.body }
}
