"use client"
// The user's categories via GET /api/categories. mutate("categories")
// anywhere refetches every picker.
import useSWR from "swr"
import type { CategoryOption } from "@/lib/categories"

export async function fetchCategories(): Promise<CategoryOption[]> {
    const res = await fetch("/api/categories")
    if (!res.ok) throw new Error("Could not load categories.")
    return res.json()
}

/** `enabled: false` skips the request (e.g. until an editor opens). */
export function useCategories(enabled = true) {
    return useSWR(enabled ? "categories" : null, fetchCategories)
}
