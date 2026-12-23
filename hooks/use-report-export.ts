// features/reports/hooks/use-report-export.ts
import { useState } from "react"
import { toast } from "sonner"
import pdfExportConfig, {
    ReportPeriod,
    ReportParams,
} from "@/lib/reports/pdf-export-config"
import { downloadCsv, toCsv } from "@/lib/reports/csv"
import { HIDDEN_COLUMNS_COOKIE } from "@/lib/reports/columns"

/** `initialHidden`: columns the user hid last time (read from the cookie). */
export function useReportExport(initialHidden: string[] = []) {
    const [loading, setLoading] = useState<string | null>(null)
    const [hidden, setHiddenState] = useState(initialHidden)
    // cookie (not localStorage) so the server renders the saved choice
    const setHidden = (value: string[]) => {
        setHiddenState(value)
        document.cookie = `${HIDDEN_COLUMNS_COOKIE}=${value.join(",")}; path=/; max-age=31536000; samesite=lax`
    }

    async function handleExport(
        period: ReportPeriod,
        format: "csv" | "pdf",
        params?: ReportParams
    ) {
        const key = `${period}-${format}`
        setLoading(key)

        try {
            const config = pdfExportConfig[period]
            const data = await config.fetchData(params)

            if (data.rows.length === 0) {
                toast.error(config.emptyMessage)
                return
            }

            if (format === "csv") {
                const suffix =
                    data.date ??
                    (data.from ? `${data.from}-to-${data.to}` : null) ??
                    data.monthName ??
                    data.year
                downloadCsv(
                    toCsv(data.rows, data.total, hidden),
                    `${period}-report-${String(suffix).replace(/\s+/g, "-")}.csv`
                )
                toast.success("CSV downloaded.")
                return
            }

            const { generate } = await config.generatePdf()
            generate(data, hidden)
            toast.success("PDF downloaded.")
        } catch (error) {
            console.error(error)
            toast.error("Something went wrong generating the report.")
        } finally {
            setLoading(null)
        }
    }

    return { loading, handleExport, hidden, setHidden }
}
