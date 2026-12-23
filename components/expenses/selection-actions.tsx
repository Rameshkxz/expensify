"use client"
// What you can do with the selected expenses: print receipts, delete, clear.
import Link from "next/link"
import { ReceiptText } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Expense } from "@/types/expenseTableTypes"
import { BulkDeleteButton } from "./bulk-delete-button"

type SelectionActionsProps = {
    expenses: Expense[]
    onClear: () => void
}

export function SelectionActions({ expenses, onClear }: SelectionActionsProps) {
    // the receipts page prints at most 100
    const canPrint = expenses.length <= 100
    const ids = expenses.map((e) => e.id).join(",")
    return (
        <>
            <span className="mr-2 hidden text-sm font-medium lg:inline">
                {expenses.length} selected
            </span>
            {canPrint && (
                <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={
                        <Link
                            href={`/dashboard/transactions/receipts?ids=${ids}`}
                        />
                    }
                >
                    <ReceiptText className="mr-1 h-4 w-4" />
                    Receipts ({expenses.length})
                </Button>
            )}
            <BulkDeleteButton expenses={expenses} onDeleted={onClear} />
            <Button variant="ghost" size="sm" onClick={onClear}>
                Clear<span className="max-lg:sr-only"> selection</span>
            </Button>
        </>
    )
}
