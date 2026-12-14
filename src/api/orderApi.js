import { axiosClient } from '@/api/axiosClient'
import { cleanParams } from '@/api/cleanParams'

export const orderApi = {
  /**
   * Checkout. The body carries only item ids, quantities, discount and payment; the backend
   * calculates every price and total and returns the full order (bill data).
   */
  checkout: (body) => axiosClient.post('/orders', body).then((r) => r.data),
  /**
   * Order summaries, newest first. Filters: from, to (yyyy-MM-dd), orderNumber, customerId,
   * cashierId, paymentMethod, status. The backend limits a cashier to their own orders of today.
   */
  list: (params) => axiosClient.get('/orders', { params: cleanParams(params) }).then((r) => r.data),
  get: (id) => axiosClient.get(`/orders/${id}`).then((r) => r.data),
  /** Admin only. Returns the voided order; its stock goes back on the shelf. */
  void: (id, reason) => axiosClient.post(`/orders/${id}/void`, { reason }).then((r) => r.data),
}
