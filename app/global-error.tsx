"use client"
// Root layout failed: replaces it entirely, so it brings its own html/body
// and plain styles (globals.css isn't guaranteed here).
export default function GlobalError({
    unstable_retry,
}: {
    error: Error & { digest?: string }
    unstable_retry: () => void
}) {
    return (
        <html lang="en">
            <body
                style={{
                    fontFamily: "system-ui, sans-serif",
                    display: "grid",
                    placeItems: "center",
                    minHeight: "100vh",
                    margin: 0,
                }}
            >
                <div style={{ textAlign: "center" }}>
                    <title>Something went wrong · Expensify</title>
                    <h2>Something went wrong</h2>
                    <button onClick={() => unstable_retry()}>Try again</button>
                </div>
            </body>
        </html>
    )
}
