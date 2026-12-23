"use client"
// Add or edit an income. Same zod schema as the server action.
import { useState } from "react"
import { useMoney } from "@/components/shared/currency-provider"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import AppDialog from "@/components/shared/app-dialog"
import FieldError from "@/components/shared/field-error"
import { incomeSchema, type IncomeFormData } from "@/schemas/income"
import {
    createIncome,
    updateIncome,
} from "@/actions/income"
import type { IncomeView } from "@/lib/income/queries"

type IncomeFormDialogProps = {
    trigger: React.ReactElement
    sources: string[]
    // present = edit mode
    income?: IncomeView
}

export function IncomeFormDialog({
    trigger,
    sources,
    income,
}: IncomeFormDialogProps) {
    const { symbol } = useMoney()
    const [open, setOpen] = useState(false)

    // built fresh each time, so a reopened edit dialog shows saved values
    const formValues = () => ({
        source: income?.source ?? "",
        amount: income?.amount ?? ("" as unknown as number),
        receivedOn: income ? new Date(income.receivedOn) : new Date(),
        transactionType: income?.transactionType ?? ("ONLINE" as const),
        note: income?.note ?? "",
    })

    const form = useForm({
        resolver: zodResolver(incomeSchema),
        defaultValues: formValues(),
    })

    const onSubmit = async (values: IncomeFormData) => {
        const result = income
            ? await updateIncome(income.id, values)
            : await createIncome(values)
        if (!result.success) {
            toast.error(result.error)
            return
        }
        toast.success(income ? "Income updated." : "Income added.")
        if (!income) form.reset(formValues())
        setOpen(false)
    }

    return (
        <AppDialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next)
                if (next && income) form.reset(formValues())
            }}
            trigger={trigger}
            title={income ? "Edit income" : "Add income"}
        >
            <form
                className="space-y-4"
                onSubmit={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    form.handleSubmit(onSubmit)(e)
                }}
            >
                <div className="space-y-1.5">
                    <Label htmlFor="source">Source</Label>
                    <Input
                        id="source"
                        list="income-sources"
                        placeholder="Salary, Freelance, Gift..."
                        autoComplete="off"
                        {...form.register("source")}
                    />
                    {/* native suggestions from past sources */}
                    <datalist id="income-sources">
                        {sources.map((s) => (
                            <option key={s} value={s} />
                        ))}
                    </datalist>
                    <FieldError
                        message={form.formState.errors.source?.message}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="amount">Amount ({symbol})</Label>
                    <Input
                        id="amount"
                        inputMode="decimal"
                        placeholder="50000"
                        {...form.register("amount")}
                    />
                    <FieldError
                        message={form.formState.errors.amount?.message}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label>Received on</Label>
                        <Controller
                            name="receivedOn"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <>
                                    <Popover>
                                        <PopoverTrigger
                                            render={
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className="w-full justify-start font-normal"
                                                >
                                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                                    {format(
                                                        field.value,
                                                        "MMM d, yyyy"
                                                    )}
                                                </Button>
                                            }
                                        />
                                        <PopoverContent className="w-auto p-0">
                                            <Calendar
                                                mode="single"
                                                required
                                                selected={field.value}
                                                onSelect={field.onChange}
                                                defaultMonth={field.value}
                                                disabled={{ after: new Date() }}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <FieldError
                                        message={fieldState.error?.message}
                                    />
                                </>
                            )}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Received via</Label>
                        <Controller
                            name="transactionType"
                            control={form.control}
                            render={({ field }) => (
                                <div className="grid grid-cols-2 gap-1">
                                    {(["CASH", "ONLINE"] as const).map((t) => (
                                        <Button
                                            key={t}
                                            type="button"
                                            variant={
                                                field.value === t
                                                    ? "default"
                                                    : "outline"
                                            }
                                            onClick={() => field.onChange(t)}
                                        >
                                            {t === "CASH" ? "Cash" : "Online"}
                                        </Button>
                                    ))}
                                </div>
                            )}
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="note">Note (optional)</Label>
                    <Textarea
                        id="note"
                        className="resize-none"
                        placeholder="September salary, project milestone..."
                        {...form.register("note")}
                    />
                    <FieldError message={form.formState.errors.note?.message} />
                </div>

                <Button
                    type="submit"
                    className="w-full"
                    disabled={form.formState.isSubmitting}
                >
                    {form.formState.isSubmitting
                        ? "Saving..."
                        : income
                          ? "Save changes"
                          : "Add income"}
                </Button>
            </form>
        </AppDialog>
    )
}
