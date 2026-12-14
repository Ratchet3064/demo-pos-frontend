import { z } from 'zod'

/** Turns an input's string value into a number; empty input becomes undefined ("required"). */
const toNumber = (value) => (value === '' || value === null || value === undefined ? undefined : Number(value))

/** Rs. amount: required, at most 2 decimal places, within DECIMAL(12,2). */
export function money(requiredMessage, { min = 0, minMessage = 'Cannot be negative' } = {}) {
  return z.preprocess(
    toNumber,
    z
      .number({ error: requiredMessage })
      .min(min, minMessage)
      .max(9_999_999_999.99, 'Amount is too large')
      .refine((v) => /^-?\d+(\.\d{1,2})?$/.test(String(v)), 'Use at most 2 decimal places'),
  )
}

/** Whole number (stock, quantities). */
export function wholeNumber(requiredMessage, { min = 0, minMessage = 'Cannot be negative', max = 1_000_000 } = {}) {
  return z.preprocess(
    toNumber,
    z
      .number({ error: requiredMessage })
      .int('Must be a whole number')
      .min(min, minMessage)
      .max(max, `Must be at most ${max.toLocaleString('en-LK')}`),
  )
}

/** Optional trimmed text; empty becomes an empty string. */
export function optionalText(max) {
  return z.string().trim().max(max, `At most ${max} characters`)
}
