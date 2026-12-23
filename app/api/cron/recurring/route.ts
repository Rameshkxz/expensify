// GET /api/cron/recurring: posts every user's due recurring expenses.
// Called by the scheduler in vercel.json (Vercel sends
// "Authorization: Bearer $CRON_SECRET"); any other scheduler can call it
// the same way.
import { prisma } from "@/lib/prisma"
import { userTimeZone } from "@/lib/auth/timezone"
import { postDueRecurring } from "@/lib/recurring/post"

export async function GET(request: Request) {
    const secret = process.env.CRON_SECRET
    if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
        return new Response("Unauthorized", { status: 401 })
    }

    const users = await prisma.users.findMany({
        where: { recurring: { some: { isActive: true } } },
        select: { id: true, timezone: true },
    })

    let failed = 0
    // one user at a time: a failure is logged and the rest still post
    for (const user of users) {
        try {
            await postDueRecurring(user.id, userTimeZone(user))
        } catch (error) {
            failed++
            console.error(`recurring cron failed for ${user.id}:`, error)
        }
    }
    return Response.json({ users: users.length, failed })
}
