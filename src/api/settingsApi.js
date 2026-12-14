import { axiosClient } from '@/api/axiosClient'

export const settingsApi = {
  /** Shop name, address, phone and bill footer. */
  getShop: () => axiosClient.get('/settings/shop').then((r) => r.data),
  /** Admin only. Returns the saved settings. */
  updateShop: (body) => axiosClient.put('/settings/shop', body).then((r) => r.data),
}
