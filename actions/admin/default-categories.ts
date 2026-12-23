"use server"
// The starter categories copied to every new user (see requireUser).
// ADMIN can view; SUPER_ADMIN can add and remove.
import * as z from "zod"
import { revalidatePath } from "next/cache"
import { Prisma } from "@/lib/generated/prisma/client"
import { prisma } from "@/lib/prisma"
import { authorizeRole } from "@/lib/auth/require-role"
import { writeAuditLogs } from "@/lib/audit/log"

// same rules as a user's own category (actions/category createCategory)
const nameSchema = z
    .string()
    .trim()
    .min(1, "Category name is required")
    .max(50, "Category name is too long.")
    .refine((n) => n.toLowerCase() !== "uncategorized", {
        message: `"Uncategorized" is reserved.`,
    })

export async function addDefaultCategory(
    input: string
): Promise<{ success: true } | { success: false; error: string }> {
    const actor = await authorizeRole("SUPER_ADMIN")
    const parsed = nameSchema.safeParse(input)
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message }
    }
    const name = parsed.data

    const exists = await prisma.defaultCategories.findFirst({
        where: { name: { equals: name, mode: "insensitive" } },
    })
    if (exists) return { success: false, error: "Category already exists." }

    try {
        await prisma.$transaction(async (tx) => {
            const created = await tx.defaultCategories.create({
                data: { name },
            })
            await writeAuditLogs(tx, actor.id, [
                {
                    action: "DEFAULT_CATEGORY_ADDED",
                    entityId: created.id,
                    details: { name },
                },
            ])
        })
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return { success: false, error: "Category already exists." }
        }
        console.error("addDefaultCategory failed:", error)
        return { success: false, error: "Could not add category." }
    }
    revalidatePath("/dashboard/admin")
    return { success: true }
}

export async function removeDefaultCategory(
    id: string
): Promise<{ success: true } | { success: false; error: string }> {
    const actor = await authorizeRole("SUPER_ADMIN")
    if (!z.uuid().safeParse(id).success) {
        return { success: false, error: "Invalid request." }
    }

    try {
        await prisma.$transaction(async (tx) => {
            const removed = await tx.defaultCategories.delete({ where: { id } })
            await writeAuditLogs(tx, actor.id, [
                {
                    action: "DEFAULT_CATEGORY_REMOVED",
                    entityId: id,
                    details: { name: removed.name },
                },
            ])
        })
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            return { success: false, error: "Category not found." }
        }
        console.error("removeDefaultCategory failed:", error)
        return { success: false, error: "Could not remove category." }
    }
    revalidatePath("/dashboard/admin")
    return { success: true }
}
