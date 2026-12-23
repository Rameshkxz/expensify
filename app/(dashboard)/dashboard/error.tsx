"use client"
// Dashboard pages: the sidebar/navbar stay, only the page area errors.
import { ErrorState } from "@/components/shared/error-state"

export default function DashboardError({
    error,
    unstable_retry,
}: {
    error: Error & { digest?: string }
    unstable_retry: () => void
}) {
    return <ErrorState error={error} retry={unstable_retry} />
}
