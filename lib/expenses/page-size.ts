// Rows per page for the expenses table; safe to import on client and server.
// Desktop picks one of PAGE_SIZES. Phones scroll instead: each step asks for
// one longer first page, so edits and deletes refresh everything on screen.
// ponytail: re-reads the loaded rows every step; cursor pages if lists get long
export const PAGE_SIZES = [10, 20, 50]
const DEFAULT_PAGE_SIZE = 20
const SCROLL_STEP = 20
// the bulk actions accept at most 500 ids (actions/expense)
export const MAX_PAGE_SIZE = 500

/** ?size= → a multiple of 10 up to the max; anything else is the default. */
export function parsePageSize(value: string | undefined) {
    const size = Number(value)
    return size >= 10 && size <= MAX_PAGE_SIZE && size % 10 === 0
        ? size
        : DEFAULT_PAGE_SIZE
}

/** Size of the first page after one more scroll step, or null at the end. */
export function nextScrollSize(page: number, size: number, rowCount: number) {
    const loaded = page * size
    // opened on a later page (a desktop link): the rows before it are missing
    if (page === 1 && (loaded >= rowCount || loaded >= MAX_PAGE_SIZE)) return null
    return Math.min(loaded + SCROLL_STEP, MAX_PAGE_SIZE)
}
