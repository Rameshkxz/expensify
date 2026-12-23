// Shown instantly while the month's income loads.
import {
    ListSkeleton,
    PageHeaderSkeleton,
    StatCardsSkeleton,
} from "@/components/shared/skeletons"

export default function IncomeLoading() {
    return (
        <div className="space-y-4">
            <PageHeaderSkeleton action />
            <StatCardsSkeleton
                count={3}
                className="grid-cols-1 sm:grid-cols-3"
            />
            <ListSkeleton rows={4} />
        </div>
    )
}
