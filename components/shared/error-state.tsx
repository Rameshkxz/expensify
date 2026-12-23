"use client"
// Shown by the error.tsx boundaries: log the error, offer a retry.
import { useEffect } from "react"
import { Button } from "@/components/ui/button"

export function ErrorState({
    error,
    retry,
}: {
    error: Error & { digest?: string }
    retry: () => void
}) {
    useEffect(() => console.error(error), [error])

    return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
            <h2 className="text-xl font-bold">Something went wrong</h2>
            <p className="text-sm text-muted-foreground">
                This page couldn&apos;t load. Your data is safe; try again.
            </p>
            <Button onClick={retry}>Try again</Button>
        </div>
    )
}
