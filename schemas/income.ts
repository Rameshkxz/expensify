// Validation for incomes. Shared by the form (client) and the server
// actions (server re-validates everything).
import * as z from "zod"
import { endOfDay } from "date-fns"

export const incomeSchema = z.object({
    source: z
        .string()
        .trim()
        .min(1, "Enter where the money came from")
        .max(80, "Keep it under 80 characters"),
    amount: z.coerce
        .number({ error: "Amount must be a number" })
        .positive("Amount must be greater than 0")
        .max(9_999_999_999, "Amount is too large")
        .multipleOf(0.01, "Amount can have at most 2 decimal places"),
    receivedOn: z
        .date({ error: "Date is required" })
        .refine(
            (d) => d <= endOfDay(new Date()),
            "Date can't be in the future"
        ),
    transactionType: z.enum(["CASH", "ONLINE"]),
    note: z.string().trim().max(200, "Keep it under 200 characters").optional(),
})

export type IncomeFormData = z.infer<typeof incomeSchema>
