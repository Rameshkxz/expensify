// A recurring expense = an expense's fields + a schedule.
import * as z from "zod"
import { expenseSchema } from "./expense"

export const recurringSchema = expenseSchema
    .omit({ expense_date: true })
    .extend({
        frequency: z.enum(["WEEKLY", "MONTHLY"]),
        start_date: z.date({ error: "Start date is required" }),
    })

// schedule is fixed once created (it anchors which runs were posted)
export const recurringEditSchema = recurringSchema.omit({
    frequency: true,
    start_date: true,
})

export type RecurringFormData = z.infer<typeof recurringSchema>
export type RecurringEditData = z.infer<typeof recurringEditSchema>
