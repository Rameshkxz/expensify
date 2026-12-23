"use client"
import { useReportExport } from "@/hooks/use-report-export"
import { ReportGrid } from "@/features/reports/components/report-grid"
import CustomReportsSection from "./custom-report-section"
import { ReportColumnsPicker } from "./report-columns-picker"

export function ReportFooter({ hiddenColumns }: { hiddenColumns: string[] }) {
    const { loading, handleExport, hidden, setHidden } =
        useReportExport(hiddenColumns)

    return (
        <div className="border-t pt-5 space-y-4">
            <div className="flex justify-end">
                <ReportColumnsPicker hidden={hidden} onChange={setHidden} />
            </div>
            <ReportGrid
                title="General reports"
                description="Export your expense data by period."
                loading={loading}
                onExport={handleExport}
            />
            <CustomReportsSection
                title={"Custom Reports"}
                description="Export the reports you need."
                loading={loading}
                onExport={handleExport}
            />
        </div>
    )
}
