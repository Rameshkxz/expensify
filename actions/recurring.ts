"use server"
// Recurring expenses: rules that post an Expense every week/month
// (lib/recurring/post.ts does the posting). Scoped to the current user.
import * as z from "zod"
import { subDays } from "date-fns"
import { revalidatePath } from "next/cache"
import requireUser from "@/lib/auth/getCurrentUser"
import { userTimeZone } from "@/lib/auth/timezone"
import { prisma } from "@/lib/prisma"
import { nextRunIndex } from "@/lib/recurring/schedule"
import { postDueRecurring } from "@/lib/recurring/post"
import {
    recurringEditSchema,
    recurringSchema,
    type RecurringEditData,
    type RecurringFormData,
} from "@/schemas/recurring"

type Result = { success: true } | { success: false; error: string }

async function ownsCategory(userId: string, categoryId?: string | null) {
    if (!categoryId) return true
    const found = await prisma.categories.findFirst({
        where: { id: categoryId, userId },
        select: { id: true },
    })
    return found !== null
}

const done = (): Result => {
    // layout posts due runs and shows totals, so refresh the whole dashboard
    revalidatePath("/dashboard", "layout")
    return { success: true }
}

export async function createRecurring(
    input: RecurringFormData
): Promise<Result> {
    const user = await requireUser()
    const parsed = recurringSchema.safeParse(input)
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message }
    }
    const d = parsed.data
    // no backfilling years of expenses; a day of slack for timezones
    if (d.start_date < subDays(new Date(), 1)) {
        return { success: false, error: "Start date can't be in the past." }
    }
    try {
        if (!(await ownsCategory(user.id, d.categoryId))) {
            return { success: false, error: "Invalid category." }
        }
        await prisma.recurringExpenses.create({
            data: {
                title: d.title,
                amount: d.amount,
                description: d.description,
                transaction_type: d.transaction_type,
                categoryId: d.categoryId ?? null,
                frequency: d.frequency,
                start_date: d.start_date,
                userId: user.id,
            },
        })
        // starts today → post now instead of waiting for the daily cron
        await postDueRecurring(user.id, userTimeZone(user))
        return done()
    } catch (error) {
        console.error("createRecurring failed:", error)
        return { success: false, error: "Could not save the recurring expense." }
    }
}

export async function updateRecurring(
    id: string,
    input: RecurringEditData
): Promise<Result> {
    const user = await requireUser()
    const parsed = recurringEditSchema.safeParse(input)
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message }
    }
    if (!z.uuid().safeParse(id).success) {
        return { success: false, error: "Recurring expense not found." }
    }
    const d = parsed.data
    try {
        if (!(await ownsCategory(user.id, d.categoryId))) {
            return { success: false, error: "Invalid category." }
        }
        // only future runs change; already-posted expenses stay as they were
        const { count } = await prisma.recurringExpenses.updateMany({
            where: { id, userId: user.id },
            data: {
                title: d.title,
                amount: d.amount,
                description: d.description,
                transaction_type: d.transaction_type,
                categoryId: d.categoryId ?? null,
                updated_at: new Date(),
            },
        })
        if (count === 0) {
            return { success: false, error: "Recurring expense not found." }
        }
        return done()
    } catch (error) {
        console.error("updateRecurring failed:", error)
        return { success: false, error: "Could not save the recurring expense." }
    }
}

/** Pause or resume. Resuming skips runs missed while paused. */
export async function setRecurringActive(
    id: string,
    active: boolean
): Promise<Result> {
    const user = await requireUser()
    if (!z.uuid().safeParse(id).success) {
        return { success: false, error: "Recurring expense not found." }
    }
    try {
        const rule = await prisma.recurringExpenses.findFirst({
            where: { id, userId: user.id },
        })
        if (!rule) {
            return { success: false, error: "Recurring expense not found." }
        }
        await prisma.recurringExpenses.update({
            where: { id },
            data: {
                isActive: active,
                runs: active
                    ? nextRunIndex(
                          rule.start_date,
                          rule.runs,
                          rule.frequency,
                          userTimeZone(user)
                      )
                    : rule.runs,
                updated_at: new Date(),
            },
        })
        if (active) await postDueRecurring(user.id, userTimeZone(user))
        return done()
    } catch (error) {
        console.error("setRecurringActive failed:", error)
        return { success: false, error: "Could not update the recurring expense." }
    }
}

export async function deleteRecurring(id: string): Promise<Result> {
    const user = await requireUser()
    if (!z.uuid().safeParse(id).success) {
        return { success: false, error: "Recurring expense not found." }
    }
    try {
        const { count } = await prisma.recurringExpenses.deleteMany({
            where: { id, userId: user.id },
        })
        if (count === 0) {
            return { success: false, error: "Recurring expense not found." }
        }
        return done()
    } catch (error) {
        console.error("deleteRecurring failed:", error)
        return { success: false, error: "Could not delete the recurring expense." }
    }
}
