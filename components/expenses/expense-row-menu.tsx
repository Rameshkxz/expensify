"use client"
// Actions for one expense. Cards: everything in the "⋮" menu. Table
// (`inline`): Edit and Delete as buttons, only Receipt in the menu.
// The dialogs sit outside the popover so closing the menu doesn't unmount them.
import { useState } from "react"
import Link from "next/link"
import { MoreVertical, Pencil, ReceiptText, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Expense } from "@/types/expenseTableTypes"
import ExpenseForm from "./expense-form"
import { DeleteExpenseButton } from "./delete-expense-button"

export function ExpenseRowMenu({
    expense,
    inline = false,
}: {
    expense: Expense
    inline?: boolean
}) {
    const [menuOpen, setMenuOpen] = useState(false)
    // kept while the dialog fades out, so its content doesn't switch
    const [dialog, setDialog] = useState<"edit" | "delete">("edit")
    const [dialogOpen, setDialogOpen] = useState(false)

    function openDialog(which: "edit" | "delete") {
        setMenuOpen(false)
        setDialog(which)
        setDialogOpen(true)
    }

    return (
        <>
            {inline && (
                <>
                    <Button
                        variant="ghost"
                        size="icon"
                        title="Edit"
                        onClick={() => openDialog("edit")}
                    >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Edit {expense.title}</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        title="Delete"
                        className="text-destructive hover:text-destructive"
                        onClick={() => openDialog("delete")}
                    >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete {expense.title}</span>
                    </Button>
                </>
            )}
            <Popover open={menuOpen} onOpenChange={setMenuOpen}>
                <PopoverTrigger
                    render={
                        <Button variant="ghost" size="icon" className="-mr-2">
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">
                                {inline ? "More actions" : "Actions"} for{" "}
                                {expense.title}
                            </span>
                        </Button>
                    }
                />
                <PopoverContent align="end" className="w-36 p-1">
                    <Button
                        variant="ghost"
                        className="w-full justify-start"
                        nativeButton={false}
                        render={
                            <Link href={`/dashboard/transactions/${expense.id}`} />
                        }
                    >
                        <ReceiptText className="mr-2 h-4 w-4" />
                        Receipt
                    </Button>
                    {!inline && (
                        <>
                            <Button
                                variant="ghost"
                                className="w-full justify-start"
                                onClick={() => openDialog("edit")}
                            >
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                            </Button>
                            <Button
                                variant="ghost"
                                className="w-full justify-start text-destructive hover:text-destructive"
                                onClick={() => openDialog("delete")}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                            </Button>
                        </>
                    )}
                </PopoverContent>
            </Popover>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {dialog === "edit"
                                ? "Update Expense"
                                : "Delete Expense?"}
                        </DialogTitle>
                        <DialogDescription>
                            {dialog === "edit"
                                ? "Update the details for your expense."
                                : "You can restore it later from Recently deleted."}
                        </DialogDescription>
                    </DialogHeader>
                    {dialog === "edit" && <ExpenseForm initialData={expense} />}
                    {dialog === "delete" && (
                        <DeleteExpenseButton id={expense.id} />
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}
