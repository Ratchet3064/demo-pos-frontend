import axios from 'axios'
import { toast } from 'sonner'

import { authStorage } from '@/utils/authStorage'

/**
 * The only axios instance. Only the api/*Api.js modules import it (architecture §3.5).
 */
export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

let unauthorizedHandler = null

/** AuthProvider registers what to do when the session is no longer valid (401). */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

axiosClient.interceptors.request.use((config) => {
  const token = authStorage.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error)
    const isLoginCall = error.config?.url?.endsWith('/auth/login')

    if (apiError.status === 401 && !isLoginCall) {
      unauthorizedHandler?.()
    } else if (apiError.status === 403) {
      toast.error(apiError.message)
    }
    return Promise.reject(apiError)
  },
)

/**
 * Normalises any axios error to the backend's ApiErrorResponse shape:
 * { status, error, message, fieldErrors }.
 */
function toApiError(error) {
  const data = error.response?.data
  if (data && typeof data === 'object' && data.error) {
    return {
      status: data.status ?? error.response.status,
      error: data.error,
      message: data.message,
      fieldErrors: data.fieldErrors ?? {},
    }
  }
  if (error.response) {
    return {
      status: error.response.status,
      error: 'HTTP_ERROR',
      message: `The server returned an error (${error.response.status}).`,
      fieldErrors: {},
    }
  }
  return {
    status: 0,
    error: 'NETWORK_ERROR',
    message: 'Cannot reach the server. Check your connection and that the backend is running.',
    fieldErrors: {},
  }
}
