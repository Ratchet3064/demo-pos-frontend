import { axiosClient } from '@/api/axiosClient'

export const userApi = {
  /** Admin only: every user account (active and inactive). */
  list: () => axiosClient.get('/users').then((r) => r.data),
}
