"use client"
// Starter categories for new users. Super admins can add and remove.
import { useState, useTransition } from "react"
import { X } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    addDefaultCategory,
    removeDefaultCategory,
} from "@/actions/admin/default-categories"

type DefaultCategoriesPanelProps = {
    categories: { id: string; name: string }[]
    canEdit: boolean
}

export function DefaultCategoriesPanel({
    categories,
    canEdit,
}: DefaultCategoriesPanelProps) {
    const [name, setName] = useState("")
    const [isPending, startTransition] = useTransition()

    function handleAdd(e: React.FormEvent) {
        e.preventDefault()
        startTransition(async () => {
            const result = await addDefaultCategory(name)
            if (!result.success) return void toast.error(result.error)
            setName("")
        })
    }

    const handleRemove = (id: string) =>
        startTransition(async () => {
            const result = await removeDefaultCategory(id)
            if (!result.success) toast.error(result.error)
        })

    return (
        <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
                New users start with these categories. Changes don&apos;t
                affect existing users.
            </p>
            {canEdit && (
                <form onSubmit={handleAdd} className="flex max-w-sm gap-2">
                    <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Groceries"
                        aria-label="New default category"
                        maxLength={50}
                        disabled={isPending}
                    />
                    <Button type="submit" disabled={isPending || !name.trim()}>
                        Add
                    </Button>
                </form>
            )}
            {categories.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No default categories. New users start empty.
                </p>
            ) : (
                <ul className="flex flex-wrap gap-2">
                    {categories.map((c) => (
                        <li key={c.id}>
                            <Badge variant="secondary" className="gap-1">
                                {c.name}
                                {canEdit && (
                                    <button
                                        type="button"
                                        onClick={() => handleRemove(c.id)}
                                        disabled={isPending}
                                        aria-label={`Remove ${c.name}`}
                                        className="rounded-sm hover:text-destructive"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                )}
                            </Badge>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
