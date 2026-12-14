import { z } from 'zod'

import { STOCK_ADJUSTMENT_OPTIONS } from '@/constants/enums'
import { optionalText, wholeNumber } from '@/schemas/fields'

/**
 * The form asks for a type, a direction (only for CORRECTION) and a positive quantity; the
 * signed `changeQty` sent to the API is derived from them. `currentStock` blocks removing more
 * than is in stock (the backend checks this too).
 */
export function makeStockAdjustmentSchema(currentStock) {
  return z
    .object({
      type: z.enum(['RESTOCK', 'DAMAGE', 'CORRECTION'], { error: 'Choose a type' }),
      direction: z.enum(['add', 'remove']),
      quantity: wholeNumber('Enter a quantity', { min: 1, minMessage: 'Must be at least 1' }),
      note: optionalText(255),
    })
    .superRefine((values, ctx) => {
      if (signedChange(values) < 0 && values.quantity > currentStock) {
        ctx.addIssue({
          code: 'custom',
          path: ['quantity'],
          message: `Only ${currentStock} in stock`,
        })
      }
    })
}

/** The direction a type forces, or null if the user chooses (CORRECTION). */
export function forcedDirection(type) {
  const option = STOCK_ADJUSTMENT_OPTIONS.find((o) => o.value === type)
  return option && option.direction !== 'either' ? option.direction : null
}

export function signedChange({ type, direction, quantity }) {
  const effective = forcedDirection(type) ?? direction
  return effective === 'remove' ? -quantity : quantity
}
