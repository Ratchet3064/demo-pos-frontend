import { axiosClient } from '@/api/axiosClient'

export const orderApi = {
  /**
   * Checkout. The body carries only item ids, quantities, discount and payment; the backend
   * calculates every price and total and returns the full order (bill data).
   */
  checkout: (body) => axiosClient.post('/orders', body).then((r) => r.data),
  get: (id) => axiosClient.get(`/orders/${id}`).then((r) => r.data),
}
