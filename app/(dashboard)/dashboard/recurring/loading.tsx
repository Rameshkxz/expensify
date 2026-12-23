// Shown instantly while the recurring rules load.
import {
    ListSkeleton,
    PageHeaderSkeleton,
} from "@/components/shared/skeletons"

export default function RecurringLoading() {
    return (
        <div className="space-y-4">
            <PageHeaderSkeleton action />
            <ListSkeleton rows={4} />
        </div>
    )
}
