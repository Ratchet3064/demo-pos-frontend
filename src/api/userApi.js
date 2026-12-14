import { axiosClient } from '@/api/axiosClient'

// Admin only (spec §6.2).
export const userApi = {
  /** Every user account (active and inactive), by full name. */
  list: () => axiosClient.get('/users').then((r) => r.data),
  create: (body) => axiosClient.post('/users', body).then((r) => r.data),
  /** `password` may be null to keep the current one. */
  update: (id, body) => axiosClient.put(`/users/${id}`, body).then((r) => r.data),
  setStatus: (id, active) => axiosClient.patch(`/users/${id}/status`, { active }),
}
