import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { authApi } from '@/api/authApi'
import { setUnauthorizedHandler } from '@/api/axiosClient'
import { queryKeys } from '@/constants/queryKeys'
import { ROLES } from '@/constants/roles'
import { AuthContext } from '@/context/authContext'
import { authStorage } from '@/utils/authStorage'

function readStoredSession() {
  const token = authStorage.getToken()
  const user = authStorage.getUser()
  return token && user ? { token, user } : null
}

/**
 * Holds the logged-in session (JWT + user) in localStorage and exposes login/logout.
 * On any 401 from the API (expired token, deactivated account) the session is cleared and
 * ProtectedRoute sends the user back to /login.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState(readStoredSession)

  const logout = useCallback(() => {
    authStorage.clear()
    setSession(null)
    queryClient.clear()
  }, [queryClient])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (authStorage.getToken()) {
        toast.error('Your session has expired. Please log in again.')
      }
      logout()
    })
    return () => setUnauthorizedHandler(null)
  }, [logout])

  // Re-validate the stored session once per app load and pick up changes (name, role).
  const { data: freshUser } = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: authApi.me,
    enabled: session !== null,
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    if (freshUser) {
      authStorage.saveUser(freshUser)
    }
  }, [freshUser])

  const login = useCallback(
    async (credentials) => {
      const { token, user } = await authApi.login(credentials)
      authStorage.save(token, user)
      queryClient.setQueryData(queryKeys.auth.me, user)
      setSession({ token, user })
      return user
    },
    [queryClient],
  )

  const value = useMemo(() => {
    const user = session ? (freshUser ?? session.user) : null
    return {
      user,
      isAuthenticated: session !== null,
      isAdmin: user?.role === ROLES.ADMIN,
      hasRole: (roles) => Boolean(user && roles.includes(user.role)),
      login,
      logout,
    }
  }, [session, freshUser, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
