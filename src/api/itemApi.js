import { axiosClient } from '@/api/axiosClient'

/** Drops empty filter values so they are not sent as `?category=`. */
function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  )
}

export const itemApi = {
  /** @returns {Promise<{content, page, size, totalElements, totalPages}>} */
  list: (params) => axiosClient.get('/items', { params: cleanParams(params) }).then((r) => r.data),
  get: (id) => axiosClient.get(`/items/${id}`).then((r) => r.data),
  getBySku: (sku) => axiosClient.get(`/items/sku/${encodeURIComponent(sku)}`).then((r) => r.data),
  categories: () => axiosClient.get('/items/categories').then((r) => r.data),
  create: (body) => axiosClient.post('/items', body).then((r) => r.data),
  update: (id, body) => axiosClient.put(`/items/${id}`, body).then((r) => r.data),
  setStatus: (id, active) => axiosClient.patch(`/items/${id}/status`, { active }),
  adjustStock: (id, body) => axiosClient.post(`/items/${id}/stock-adjustments`, body).then((r) => r.data),
  stockMovements: (id, params) =>
    axiosClient.get(`/items/${id}/stock-movements`, { params: cleanParams(params) }).then((r) => r.data),
}
