// Per-user cache for spending reads (dashboard, top bar, reports).
// Every write to a user's expenses or incomes, and any category rename or
// delete, must call invalidateUserData(userId), or that user sees stale
// numbers until the TTL below runs out.
// ponytail: unstable_cache like lib/categories.ts; move to "use cache" +
// cacheTag if the app opts into Cache Components
import { revalidateTag, unstable_cache } from "next/cache"

const tag = (userId: string) => `user-data:${userId}`

// safety net: caps staleness at 5 minutes if a write path forgets to invalidate
const TTL_SECONDS = 300

/**
 * Cache `fn`'s result for this user. `key` must hold every input `fn` uses
 * besides userId (date range, timezone, limit...). Results go through JSON
 * on a cache hit: Dates come back as strings, so rehydrate them.
 */
export function cachedForUser<T>(
    userId: string,
    key: string[],
    fn: () => Promise<T>
): Promise<T> {
    return unstable_cache(fn, [tag(userId), ...key], {
        tags: [tag(userId)],
        revalidate: TTL_SECONDS,
    })()
}

/** Drop the user's cached reads; the next request fetches fresh data. */
export function invalidateUserData(userId: string) {
    // expire: 0 = immediate; works in Server Actions and Route Handlers (cron)
    revalidateTag(tag(userId), { expire: 0 })
}
