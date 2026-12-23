// GET /api/categories: the signed-in user's categories, for client pickers
// that refetch after creating one (SWR key "categories").
import requireUser from "@/lib/auth/getCurrentUser"
import { getCachedCategories } from "@/lib/categories"

export async function GET() {
    const user = await requireUser()
    return Response.json(await getCachedCategories(user.id))
}
