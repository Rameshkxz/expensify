// Receipt-shaped placeholder (overrides the parent table skeleton).
import { Skeleton } from "@/components/ui/skeleton"

export default function ReceiptLoading() {
    return (
        <div className="mx-auto max-w-md space-y-4">
            <div className="flex justify-between">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-8 w-20" />
            </div>
            <Skeleton className="h-96 w-full rounded-lg" />
        </div>
    )
}
