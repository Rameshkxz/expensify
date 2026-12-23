"use client"
// Everything else, including a failing dashboard layout.
import { ErrorState } from "@/components/shared/error-state"

export default function AppError({
    error,
    unstable_retry,
}: {
    error: Error & { digest?: string }
    unstable_retry: () => void
}) {
    return <ErrorState error={error} retry={unstable_retry} />
}
