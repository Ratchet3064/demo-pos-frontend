// Day boundaries follow the shop's time zone, not the browser's (spec §7).
const SHOP_TIME_ZONE = 'Asia/Colombo'

/** Today in the shop as "yyyy-MM-dd" (the en-CA locale formats dates that way). */
export function shopToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: SHOP_TIME_ZONE }).format(new Date())
}
