// ‹ September 2026 › — links to `${basePath}?month=yyyy-MM`.
// No going past the current month.
import Link from "next/link"
import { addMonths, format } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"

type MonthSwitcherProps = {
    basePath: string
    year: number
    month: number // 1-12
}

export function MonthSwitcher({ basePath, year, month }: MonthSwitcherProps) {
    const shown = new Date(year, month - 1, 1)
    const href = (d: Date) => `${basePath}?month=${format(d, "yyyy-MM")}`
    const isLatest = format(shown, "yyyy-MM") >= format(new Date(), "yyyy-MM")
    const arrow = buttonVariants({ variant: "ghost", size: "icon" })

    return (
        <div className="flex items-center gap-1">
            <Link
                href={href(addMonths(shown, -1))}
                aria-label="Previous month"
                className={arrow}
            >
                <ChevronLeft className="h-4 w-4" />
            </Link>
            <span className="w-36 text-center font-medium">
                {format(shown, "MMMM yyyy")}
            </span>
            {isLatest ? (
                <Button
                    variant="ghost"
                    size="icon"
                    disabled
                    aria-label="Next month"
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            ) : (
                <Link
                    href={href(addMonths(shown, 1))}
                    aria-label="Next month"
                    className={arrow}
                >
                    <ChevronRight className="h-4 w-4" />
                </Link>
            )}
        </div>
    )
}
