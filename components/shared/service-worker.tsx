"use client"
// Registers public/sw.js (offline fallback page). Renders nothing.
import { useEffect } from "react"

export function ServiceWorker() {
    useEffect(() => {
        if ("serviceWorker" in navigator) {
            navigator.serviceWorker
                .register("/sw.js", { scope: "/", updateViaCache: "none" })
                .catch((e) => console.error("Service worker failed:", e))
        }
    }, [])
    return null
}
