const numberFormat = new Intl.NumberFormat('en-LK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Formats an amount in Sri Lankan Rupees: 1250 -> "Rs. 1,250.00", -1250 -> "-Rs. 1,250.00".
 * The only way money is displayed in the app (spec §7).
 */
export function formatLKR(value) {
  const amount = Number(value ?? 0)
  if (!Number.isFinite(amount)) {
    return 'Rs. 0.00'
  }
  const rounded = Math.round(amount * 100) / 100
  const formatted = numberFormat.format(Math.abs(rounded))
  return rounded < 0 ? `-Rs. ${formatted}` : `Rs. ${formatted}`
}
