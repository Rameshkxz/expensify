"use client"
// The phone "More" menu starts bulk category edit on the transactions page
// through the URL (?edit=1), so it works from any page.
import { useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"

const TRANSACTIONS = "/dashboard/transactions"
const PARAM = "edit"

/** Link that opens bulk edit; keeps the current filters when already there. */
export function useBulkEditHref() {
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const params = new URLSearchParams(
        pathname === TRANSACTIONS ? searchParams : undefined
    )
    params.set(PARAM, "1")
    return `${TRANSACTIONS}?${params}`
}

/** Calls `start` for ?edit=1, then drops it so the link works again and a
 *  reload doesn't reopen the editor. */
export function useBulkEditFromUrl(start: () => void) {
    const requested = useSearchParams().has(PARAM)
    useEffect(() => {
        if (!requested) return
        start()
        const params = new URLSearchParams(window.location.search)
        params.delete(PARAM)
        const query = params.toString()
        window.history.replaceState(
            null,
            "",
            window.location.pathname + (query && `?${query}`)
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [requested])
}
