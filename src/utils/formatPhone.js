/** "0771234567" → "077 123 4567". Anything that is not a 10-digit number is returned as is. */
export function formatPhone(phone) {
  if (!phone) return ''
  return /^\d{10}$/.test(phone) ? `${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6)}` : phone
}
