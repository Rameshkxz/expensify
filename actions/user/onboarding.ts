"use server"
// Marks the first-run welcome screen as done. Currency, timezone and budget
// are saved by their own actions as the user fills the screen in.
import { redirect } from "next/navigation"
import requireUser from "@/lib/auth/getCurrentUser"
import { prisma } from "@/lib/prisma"

export async function finishOnboarding() {
    const user = await requireUser()
    if (user.onboarded_at === null) {
        await prisma.users.update({
            where: { id: user.id },
            data: { onboarded_at: new Date() },
        })
    }
    redirect("/dashboard")
}
