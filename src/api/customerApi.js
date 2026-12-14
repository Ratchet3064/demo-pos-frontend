import { axiosClient } from '@/api/axiosClient'
import { cleanParams } from '@/api/cleanParams'

export const customerApi = {
  /** @returns {Promise<{content, page, size, totalElements, totalPages}>} */
  list: (params) => axiosClient.get('/customers', { params: cleanParams(params) }).then((r) => r.data),
  /** Includes orderCount and totalSpent. */
  get: (id) => axiosClient.get(`/customers/${id}`).then((r) => r.data),
  create: (body) => axiosClient.post('/customers', body).then((r) => r.data),
  update: (id, body) => axiosClient.put(`/customers/${id}`, body).then((r) => r.data),
  setStatus: (id, active) => axiosClient.patch(`/customers/${id}/status`, { active }),
  /** The customer's completed and voided orders, newest first. */
  orders: (id, params) =>
    axiosClient.get(`/customers/${id}/orders`, { params: cleanParams(params) }).then((r) => r.data),
}
