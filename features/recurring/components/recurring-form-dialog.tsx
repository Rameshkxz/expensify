"use client"
// Add or edit a recurring expense. The schedule (frequency, start date) is
// fixed after creation; edits only change future runs.
import { useState } from "react"
import { useMoney } from "@/components/shared/currency-provider"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { format, startOfDay } from "date-fns"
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
import { CategoryPicker } from "@/components/expenses/category-picker"
import { recurringSchema, type RecurringFormData } from "@/schemas/recurring"
import {
    createRecurring,
    updateRecurring,
} from "@/actions/recurring"
import type { RecurringView } from "@/lib/recurring/queries"

// a toggle row of buttons, as in the expense form
function Choice<T extends string>({
    options,
    value,
    onChange,
    disabled,
}: {
    options: readonly (readonly [T, string])[]
    value: T
    onChange: (v: T) => void
    disabled?: boolean
}) {
    return (
        <div className="grid grid-cols-2 gap-1">
            {options.map(([v, label]) => (
                <Button
                    key={v}
                    type="button"
                    disabled={disabled}
                    variant={value === v ? "default" : "outline"}
                    onClick={() => onChange(v)}
                >
                    {label}
                </Button>
            ))}
        </div>
    )
}

export function RecurringFormDialog({
    trigger,
    rule,
}: {
    trigger: React.ReactElement
    // present = edit mode
    rule?: RecurringView
}) {
    const { symbol } = useMoney()
    const [open, setOpen] = useState(false)

    const formValues = (): RecurringFormData => ({
        title: rule?.title ?? "",
        amount: rule?.amount ?? ("" as unknown as number),
        description: rule?.description ?? "",
        categoryId: rule?.categoryId ?? null,
        transaction_type: rule?.transactionType ?? "ONLINE",
        frequency: rule?.frequency ?? "MONTHLY",
        start_date: rule ? new Date(rule.startDate) : startOfDay(new Date()),
    })

    const form = useForm<RecurringFormData>({
        resolver: zodResolver(recurringSchema),
        defaultValues: formValues(),
    })

    const onSubmit = async (values: RecurringFormData) => {
        const result = rule
            ? await updateRecurring(rule.id, values)
            : await createRecurring(values)
        if (!result.success) {
            toast.error(result.error)
            return
        }
        toast.success(rule ? "Recurring expense updated." : "Recurring expense added.")
        if (!rule) form.reset(formValues())
        setOpen(false)
    }

    const errors = form.formState.errors

    return (
        <AppDialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next)
                if (next && rule) form.reset(formValues())
            }}
            trigger={trigger}
            title={rule ? "Edit recurring expense" : "Add recurring expense"}
            description={
                rule
                    ? "Changes apply to future expenses only."
                    : "Posted automatically as a normal expense on each due date."
            }
        >
            <form
                className="space-y-4"
                onSubmit={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    form.handleSubmit(onSubmit)(e)
                }}
            >
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            placeholder="Rent, Netflix..."
                            {...form.register("title")}
                        />
                        <FieldError message={errors.title?.message} />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="amount">Amount ({symbol})</Label>
                        <Input
                            id="amount"
                            inputMode="decimal"
                            placeholder="15000"
                            {...form.register("amount")}
                        />
                        <FieldError message={errors.amount?.message} />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                        <Label>Repeats</Label>
                        <Controller
                            name="frequency"
                            control={form.control}
                            render={({ field }) => (
                                <Choice
                                    options={[
                                        ["WEEKLY", "Weekly"],
                                        ["MONTHLY", "Monthly"],
                                    ]}
                                    value={field.value}
                                    onChange={field.onChange}
                                    disabled={!!rule}
                                />
                            )}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Starts on</Label>
                        <Controller
                            name="start_date"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <>
                                    <Popover>
                                        <PopoverTrigger
                                            disabled={!!rule}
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
                                                disabled={{
                                                    before: startOfDay(
                                                        new Date()
                                                    ),
                                                }}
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
                </div>

                <div className="space-y-1.5">
                    <Label>Paid via</Label>
                    <Controller
                        name="transaction_type"
                        control={form.control}
                        render={({ field }) => (
                            <Choice
                                options={[
                                    ["CASH", "Cash"],
                                    ["ONLINE", "Online"],
                                ]}
                                value={field.value}
                                onChange={field.onChange}
                            />
                        )}
                    />
                </div>

                <Controller
                    name="categoryId"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <div>
                            <CategoryPicker
                                value={field.value}
                                onChange={field.onChange}
                            />
                            <FieldError message={fieldState.error?.message} />
                        </div>
                    )}
                />

                <div className="space-y-1.5">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                        id="description"
                        className="resize-none"
                        placeholder="Monthly flat rent"
                        {...form.register("description")}
                    />
                    <FieldError message={errors.description?.message} />
                </div>

                <Button
                    type="submit"
                    className="w-full"
                    disabled={form.formState.isSubmitting}
                >
                    {form.formState.isSubmitting
                        ? "Saving..."
                        : rule
                          ? "Save changes"
                          : "Add recurring expense"}
                </Button>
            </form>
        </AppDialog>
    )
}
