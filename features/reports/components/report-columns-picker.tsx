"use client"
// Show/hide optional columns in exported reports (PDF and CSV).
import { Columns3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
    Popover,
    PopoverContent,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover"
import { OPTIONAL_COLUMNS } from "@/lib/reports/columns"

export function ReportColumnsPicker({
    hidden,
    onChange,
}: {
    hidden: string[]
    onChange: (hidden: string[]) => void
}) {
    return (
        <Popover>
            <PopoverTrigger render={<Button variant="outline" size="sm" />}>
                <Columns3 className="mr-1 h-4 w-4" />
                Columns
                {hidden.length > 0 && ` (${hidden.length} hidden)`}
            </PopoverTrigger>
            <PopoverContent align="end" className="w-56">
                <PopoverTitle>Columns in reports</PopoverTitle>
                <div className="space-y-2">
                    {OPTIONAL_COLUMNS.map((col) => (
                        <Label key={col} className="flex items-center gap-2">
                            <Checkbox
                                checked={!hidden.includes(col)}
                                onCheckedChange={(shown) =>
                                    onChange(
                                        shown
                                            ? hidden.filter((c) => c !== col)
                                            : [...hidden, col]
                                    )
                                }
                            />
                            {col}
                        </Label>
                    ))}
                </div>
                <p className="text-xs text-muted-foreground">
                    Title and amount are always included.
                </p>
            </PopoverContent>
        </Popover>
    )
}
