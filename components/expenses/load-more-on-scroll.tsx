"use client"
// Phones: loads more expenses when the end of the list comes near. The button
// is the fallback when a load fails. Hidden on md+, where it never triggers.
import { useEffect, useRef } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

type LoadMoreOnScrollProps = {
    loading: boolean
    paused: boolean // a filter change is loading; don't overwrite it
    onLoadMore: () => void
}

// the parent remounts this (key) on every query change, so onLoadMore is fresh
// and a list that still doesn't fill the screen loads again
export function LoadMoreOnScroll({
    loading,
    paused,
    onLoadMore,
}: LoadMoreOnScrollProps) {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (paused || !ref.current) return
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return
                observer.disconnect() // once per step
                onLoadMore()
            },
            { rootMargin: "400px" }
        )
        observer.observe(ref.current)
        return () => observer.disconnect()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paused])

    return (
        <div ref={ref} className="flex justify-center py-4" aria-live="polite">
            <Button
                variant="ghost"
                onClick={onLoadMore}
                disabled={loading || paused}
            >
                {loading && <Loader2 className="animate-spin" />}
                {loading ? "Loading..." : "Load more"}
            </Button>
        </div>
    )
}
