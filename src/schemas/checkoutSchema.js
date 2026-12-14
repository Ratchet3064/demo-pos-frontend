import { z } from 'zod'

import { DISCOUNT_TYPES, PAYMENT_METHODS } from '@/constants/enums'
import { formatLKR } from '@/utils/formatLKR'

// Mirrors the backend checkout rules (spec §4.5.2, §4.5.3) for instant feedback on the POS
// screen. The backend still re-checks everything, including stock.

const TWO_DECIMALS = /^\d+(\.\d{1,2})?$/

const amountText = (label) =>
  z
    .string()
    .trim()
    .min(1, `Enter ${label}`)
    .regex(TWO_DECIMALS, 'Use a positive amount with at most 2 decimal places')

/**
 * Validates the discount and payment inputs against the current cart totals.
 * Field names: discountValue, amountTendered, cardReference, discountNote.
 */
export function makeCheckoutSchema({ subtotal, total }) {
  return z
    .object({
      discountType: z.enum(Object.values(DISCOUNT_TYPES)),
      discountValue: z.string(),
      discountNote: z.string().trim().max(255, 'At most 255 characters'),
      paymentMethod: z.enum(Object.values(PAYMENT_METHODS)),
      amountTendered: z.string(),
      cardReference: z.string().trim().max(50, 'At most 50 characters'),
    })
    .superRefine((values, ctx) => {
      const issue = (path, message) => ctx.addIssue({ code: 'custom', path: [path], message })

      if (values.discountType !== DISCOUNT_TYPES.NONE) {
        const parsed = amountText('a discount value').safeParse(values.discountValue)
        if (!parsed.success) {
          issue('discountValue', parsed.error.issues[0].message)
        } else if (values.discountType === DISCOUNT_TYPES.PERCENTAGE && Number(parsed.data) > 100) {
          issue('discountValue', 'A percentage discount must be between 0 and 100')
        } else if (values.discountType === DISCOUNT_TYPES.FIXED && Number(parsed.data) > subtotal) {
          issue('discountValue', `The discount cannot be more than the subtotal (${formatLKR(subtotal)})`)
        }
      }

      if (values.paymentMethod === PAYMENT_METHODS.CASH) {
        const parsed = amountText('the amount tendered').safeParse(values.amountTendered)
        if (!parsed.success) {
          issue('amountTendered', parsed.error.issues[0].message)
        } else if (Number(parsed.data) < total) {
          issue('amountTendered', `Not enough: the total is ${formatLKR(total)}`)
        }
      }
    })
}

/** { field: firstMessage } for the inputs, or {} when the values are valid. */
export function checkoutErrors(schema, values) {
  const result = schema.safeParse(values)
  if (result.success) return {}
  return result.error.issues.reduce((errors, issue) => {
    const field = issue.path[0]
    return errors[field] ? errors : { ...errors, [field]: issue.message }
  }, {})
}

/** The POST /orders body. Prices and totals are never sent. */
export function toCheckoutRequest({ lines, customer, discount, payment }) {
  const hasDiscount = discount.type !== DISCOUNT_TYPES.NONE
  const isCash = payment.method === PAYMENT_METHODS.CASH
  return {
    customerId: customer?.id ?? null,
    items: lines.map((line) => ({ itemId: line.itemId, quantity: line.qty })),
    discountType: discount.type,
    discountValue: hasDiscount ? Number(discount.value) : null,
    discountNote: hasDiscount ? discount.note.trim() || null : null,
    paymentMethod: payment.method,
    amountTendered: isCash ? Number(payment.tendered) : null,
    cardReference: isCash ? null : payment.cardReference.trim() || null,
  }
}
