import { useContext } from 'react'

import { AuthContext } from '@/context/authContext'

/**
 * @returns {{ user, isAuthenticated: boolean, isAdmin: boolean, hasRole: (roles: string[]) => boolean,
 *            login: (credentials) => Promise<object>, logout: () => void }}
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return context
}
