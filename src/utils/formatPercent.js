/** A margin from the API: 25.93 → "25.93%"; null/undefined (no revenue) → "—" (spec §4.9.1). */
export function formatPercent(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—'
  return `${Number(value).toFixed(2)}%`
}
