// CSV export of report rows (same data the PDFs use).
import { pickColumns } from "./columns"

type ReportRow = {
    date: string
    time: string
    category: string
    title: string
    paymentType: string
    amount: number
    note: string
}

const HEADERS = [
    "Date",
    "Time",
    "Category",
    "Title",
    "Payment",
    "Amount",
    "Note",
]

// RFC 4180 quoting, plus a leading ' on cells Excel would run as formulas
function cell(value: string | number) {
    let s = String(value)
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** Any table (first line = headers) → CSV text. */
export function rowsToCsv(lines: (string | number)[][]) {
    return lines.map((line) => line.map(cell).join(",")).join("\r\n")
}

export function toCsv(
    rows: ReportRow[],
    total: number,
    hidden: readonly string[] = []
) {
    const { head, body } = pickColumns(
        HEADERS,
        rows.map((r) => [
            r.date,
            r.time,
            r.category,
            r.title,
            r.paymentType,
            r.amount,
            r.note,
        ]),
        hidden
    )
    // "Total" sits just left of Amount (Title is always before it)
    const at = head.indexOf("Amount")
    const footer = head.map((_, i) =>
        i === at ? total : i === at - 1 ? "Total" : ""
    )
    return rowsToCsv([head, ...body, footer])
}

/** CSV text → rows of cells. Undoes rowsToCsv's quoting and formula guard. */
export function parseCsv(text: string): string[][] {
    const rows: string[][] = []
    let row: string[] = []
    let cur = ""
    let quoted = false
    const endCell = () => {
        row.push(/^'[=+\-@\t\r]/.test(cur) ? cur.slice(1) : cur)
        cur = ""
    }
    const s = text.replace(/^﻿/, "")
    for (let i = 0; i < s.length; i++) {
        const ch = s[i]
        if (quoted) {
            if (ch !== '"') cur += ch
            else if (s[i + 1] === '"') {
                cur += '"'
                i++
            } else quoted = false
        } else if (ch === '"') quoted = true
        else if (ch === ",") endCell()
        else if (ch === "\n" || ch === "\r") {
            if (ch === "\r" && s[i + 1] === "\n") i++
            endCell()
            rows.push(row)
            row = []
        } else cur += ch
    }
    if (cur || row.length) {
        endCell()
        rows.push(row)
    }
    return rows
}

export function downloadCsv(csv: string, fileName: string) {
    // BOM so Excel reads UTF-8 (e.g. Nepali text) correctly
    const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)
}
