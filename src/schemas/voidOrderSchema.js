import { z } from 'zod'

// Mirrors VoidOrderRequest: @NotBlank @Size(max = 255) on the trimmed reason.
export const voidOrderSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Enter the reason for voiding this order')
    .max(255, 'Reason must be at most 255 characters'),
})
