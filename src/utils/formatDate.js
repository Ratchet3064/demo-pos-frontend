// The API sends shop-local (Asia/Colombo) times without an offset, e.g. "2026-12-14T15:42:10",
// and dates as "2026-12-14". Both are shown exactly as sent (spec §7).

const pad = (n) => String(n).padStart(2, '0')

function toDate(value) {
  if (value instanceof Date) {
    return value
  }
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    // A date-only string would otherwise be parsed as UTC midnight
    return new Date(`${value}T00:00:00`)
  }
  return new Date(value)
}

/** "14/12/2026" */
export function formatDate(value) {
  if (!value) return ''
  const d = toDate(value)
  if (Number.isNaN(d.getTime())) return ''
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}

/** "14/12/2026 03:42 PM" */
export function formatDateTime(value) {
  if (!value) return ''
  const d = toDate(value)
  if (Number.isNaN(d.getTime())) return ''
  const hours12 = d.getHours() % 12 || 12
  const period = d.getHours() < 12 ? 'AM' : 'PM'
  return `${formatDate(d)} ${pad(hours12)}:${pad(d.getMinutes())} ${period}`
}
