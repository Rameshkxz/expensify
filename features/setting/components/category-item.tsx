"use client"

import {
    deleteCategory,
    setCategoryActive,
    updateCategory,
} from "@/actions/category"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { useSWRConfig } from "swr"
import { CategoryDialog } from "./category-form"
import AppDialog from "@/components/shared/app-dialog"
import { useState } from "react"

type Category = {
    id: string | null
    name: string
    isActive: boolean
}

export function CategoryItem({ category }: { category: Category }) {
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const { mutate } = useSWRConfig()

    async function handleUpdate(values: { name: string }) {
        if (values.name.trim() === category.name) return
        if (category.id === null) return

        const result = await updateCategory(values.name, category.id)
        if (result.success) {
            toast.success("Category updated successfully.")
            mutate("categories")
        } else {
            toast.error(
                result.error ?? "Something went wrong. Please try again."
            )
            throw new Error("Failed to update category") // keeps dialog open
        }
    }

    async function handleToggleActive() {
        if (category.id === null) return
        const result = await setCategoryActive(category.id, !category.isActive)
        if (result.success) {
            toast.success(
                category.isActive
                    ? "Category deactivated."
                    : "Category reactivated."
            )
            mutate("categories")
        } else {
            toast.error(result.error ?? "Something went wrong.")
        }
    }

    async function handleDelete() {
        if (category.id === null) return

        setIsDeleting(true)
        try {
            const result = await deleteCategory(category.id)
            if (result?.success) {
                toast.success("Category deleted successfully.")
                mutate("categories")
            } else {
                toast.error(result?.error ?? "Something went wrong.")
            }
        } finally {
            setIsDeleting(false)
            setDeleteOpen(false)
        }
    }

    return (
        <div className="flex items-center justify-between text-sm">
            <span className={category.isActive ? "" : "text-muted-foreground"}>
                {category.name}
                {!category.isActive && " (inactive)"}
            </span>
            {category.id !== null && (
                <div className="flex">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleToggleActive}
                        title={category.isActive ? "Deactivate" : "Reactivate"}
                        aria-label={`${category.isActive ? "Deactivate" : "Reactivate"} ${category.name}`}
                    >
                        {category.isActive ? (
                            <EyeOff className="h-4 w-4" />
                        ) : (
                            <Eye className="h-4 w-4" />
                        )}
                    </Button>
                    <CategoryDialog
                        mode="edit"
                        category={{ id: category.id, name: category.name }}
                        onSubmit={handleUpdate}
                    />
                    <AppDialog
                        open={deleteOpen}
                        onOpenChange={setDeleteOpen}
                        trigger={
                            <Button variant="ghost" size="icon">
                                <Trash2 className="h-4 w-4 text-red-500 cursor-pointer" />
                            </Button>
                        }
                        title="Delete Category"
                        description="This action cannot be undone."
                    >
                        <Button
                            variant="ghost"
                            size="icon"
                            className="bg-black text-white w-fit px-4 hover:bg-black hover:text-white"
                            onClick={handleDelete}
                        >
                            {isDeleting ? "Deleting..." : "Yes! Confirm."}
                        </Button>
                    </AppDialog>
                </div>
            )}
        </div>
    )
}
