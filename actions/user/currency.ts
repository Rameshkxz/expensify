"use server"
// The current user's currency. Only changes how amounts are labelled:
// stored numbers are never converted.
import { revalidatePath } from "next/cache"
import requireUser from "@/lib/auth/getCurrentUser"
import { prisma } from "@/lib/prisma"
import { isCurrency } from "@/lib/money"

export async function setMyCurrency(currency: unknown) {
    const user = await requireUser()
    if (!isCurrency(currency)) {
        return { success: false, error: "Unsupported currency." }
    }

    await prisma.users.update({
        where: { id: user.id },
        data: { currency, updated_at: new Date() },
    })
    // every page shows amounts (incl. /welcome, outside the dashboard)
    revalidatePath("/", "layout")
    return { success: true }
}
