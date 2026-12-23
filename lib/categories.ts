// Category list read. Plain server module (not "use server"): it takes a
// userId, so it must never be callable from the browser.
import { unstable_cache } from "next/cache"
import { prisma } from "@/lib/prisma"

export type CategoryOption = { id: string | null; name: string; isActive: boolean }

export const getCachedCategories = unstable_cache(
    async (userId: string): Promise<CategoryOption[]> => {
        const categories = await prisma.categories.findMany({
            where: { userId },
            select: { id: true, name: true, isActive: true },
            orderBy: { name: "asc" },
        })

        return [
            { id: null, name: "Uncategorized", isActive: true },
            ...categories,
        ]
    },
    ["categories"],
    { revalidate: 43200, tags: ["categories"] }
)
