import jsPDF from "jspdf"
import { formatMoney, type Currency } from "@/lib/money"
import autoTable from "jspdf-autotable"
import { pdfTable } from "@/lib/reports/columns"

interface DailyReportData {
    date: string
    user: string
    currency: Currency
    total: number
    rows: {
        time: string
        category: string
        title: string
        paymentType: string
        amount: number
        note: string
    }[]
}

export function generateDailyReportPdf(
    data: DailyReportData,
    hidden: readonly string[] = []
) {
    const doc = new jsPDF({
        orientation: "portrait",
        format: "a4",
    })

    doc.setFontSize(16)
    doc.text("Daily Expense Report", 14, 18)

    doc.setFontSize(10)
    doc.setTextColor(100)
    doc.text(`User: ${data.user}`, 14, 26)
    doc.text(`Date: ${data.date}`, 14, 32)
    doc.text(`Total: ${formatMoney(data.total, data.currency)}`, 14, 36)

    autoTable(doc, {
        startY: 42,
        ...pdfTable(
            ["S.N.", "Title", "Category", "Payment", "Amount", "Note"],
            data.rows.map((r, i) => [
                i + 1,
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

    doc.save(`daily-report-${data.date}.pdf`)
}
