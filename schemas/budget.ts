// Validation for budgets. Shared by the form (client) and the server action.
import * as z from "zod"

export const budgetSchema = z.object({
    // null = overall monthly budget
    categoryId: z.uuid("Invalid category").nullable(),
    amount: z.coerce
        .number({ error: "Limit must be a number" })
        .positive("Limit must be greater than 0")
        .max(9_999_999_999, "Limit is too large")
        .multipleOf(0.01, "Limit can have at most 2 decimal places"),
})

export type BudgetFormData = z.infer<typeof budgetSchema>
