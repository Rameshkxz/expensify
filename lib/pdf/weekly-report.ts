import jsPDF from "jspdf"
import { formatMoney, type Currency } from "@/lib/money"
import autoTable from "jspdf-autotable"
import { pdfTable } from "@/lib/reports/columns"

interface WeeklyReportData {
    title?: string
    from: string
    to: string
    total: number
    user: string
    currency: Currency
    rows: {
        time: string
        date: string
        title: string
        category: string
        paymentType: string
        amount: number
        note: string
    }[]
}

export function generateWeeklyReportPdf(
    data: WeeklyReportData,
    hidden: readonly string[] = []
) {
    const doc = new jsPDF({ orientation: "portrait", format: "a4" })

    doc.setFontSize(16)
    doc.text(data.title ?? "Weekly Expense Report", 14, 18)
    doc.setFontSize(10)
    doc.setTextColor(100)
    doc.text(`User: ${data.user}`, 14, 26)
    doc.text(`From: ${data.from}`, 14, 32)
    doc.text(`To: ${data.to}`, 14, 36)
    doc.text(`Total: ${formatMoney(data.total, data.currency)}`, 14, 40)

    autoTable(doc, {
        startY: 45,
        ...pdfTable(
            ["S.N.", "Date", "Title", "Category", "Payment", "Amount", "Note"],
            data.rows.map((r, i) => [
                i + 1,
                r.date,
                r.title,
                r.category,
                r.paymentType,
                formatMoney(r.amount, data.currency),
                r.note,
            ]),
            hidden
        ),
        headStyles: { fillColor: [30, 30, 30] },
        styles: { fontSize: 9 },
    })

    doc.save(
        `${data.title ? "expense" : "weekly"}-report-${data.from}-${data.to}.pdf`
    )
}
