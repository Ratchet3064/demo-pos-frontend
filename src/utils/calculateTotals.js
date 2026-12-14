import { DISCOUNT_TYPES } from '@/constants/enums'

// Cart preview maths in whole cents, so 0.1 + 0.2 style float errors never reach the screen.
// Display only: the backend recalculates everything at checkout and the bill shows its values.

const toCents = (value) => Math.round(Number(value) * 100)
const fromCents = (cents) => cents / 100

/** A number from a text input, or null when it is empty or not a number. */
export function parseAmount(value) {
  if (value === '' || value === null || value === undefined) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

/**
 * @param lines    [{ unitPrice, qty }]
 * @param discount { type, value } (value may be a string from an input)
 * @returns {{ subtotal, discountAmount, total, itemCount }} amounts in Rs.; the discount is 0
 *          while its value is missing or out of range (the form shows that error separately)
 */
export function calculateTotals(lines, discount) {
  const subtotalCents = lines.reduce((sum, line) => sum + Math.round(toCents(line.unitPrice) * line.qty), 0)
  const itemCount = lines.reduce((sum, line) => sum + line.qty, 0)

  let discountCents = 0
  const value = parseAmount(discount?.value)
  if (discount?.type === DISCOUNT_TYPES.PERCENTAGE && value !== null && value >= 0 && value <= 100) {
    discountCents = Math.round((subtotalCents * value) / 100)
  } else if (discount?.type === DISCOUNT_TYPES.FIXED && value !== null && value >= 0) {
    discountCents = Math.min(toCents(value), subtotalCents)
  }

  return {
    subtotal: fromCents(subtotalCents),
    discountAmount: fromCents(discountCents),
    total: fromCents(subtotalCents - discountCents),
    itemCount,
  }
}

/** Change for a cash payment, or null when the tendered amount is missing. */
export function calculateChange(total, tendered) {
  const paid = parseAmount(tendered)
  return paid === null ? null : fromCents(toCents(paid) - toCents(total))
}
