/** Page buttons to show: first, last and the current page's neighbours.
 *  pageNumbers(5, 9) -> [1, "…", 4, 5, 6, "…", 9] */
export function pageNumbers(current: number, count: number): (number | "…")[] {
    const pages = [...new Set([1, current - 1, current, current + 1, count])]
        .filter((p) => p >= 1 && p <= count)
        .sort((a, b) => a - b)
    return pages.flatMap((p, i) => {
        const gap = i ? p - pages[i - 1] : 1
        // "…" never stands for a single page: show that page instead
        if (gap === 2) return [p - 1, p]
        return gap > 2 ? ["…" as const, p] : [p]
    })
}
