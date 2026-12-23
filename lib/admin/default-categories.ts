// Read side of the starter categories (ADMIN and above). Plain server
// module, NOT "use server"; writes are in actions/admin/default-categories.ts.
import { prisma } from "@/lib/prisma"
import { authorizeRole } from "@/lib/auth/require-role"

export async function getDefaultCategories() {
    await authorizeRole("ADMIN")
    return prisma.defaultCategories.findMany({ orderBy: { name: "asc" } })
}
