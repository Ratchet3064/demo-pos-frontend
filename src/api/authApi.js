import { axiosClient } from '@/api/axiosClient'

export const authApi = {
  /** @returns {Promise<{token, tokenType, expiresIn, user}>} */
  login: (credentials) => axiosClient.post('/auth/login', credentials).then((r) => r.data),

  me: () => axiosClient.get('/auth/me').then((r) => r.data),
}
