import { Navigate, Outlet, useLocation } from 'react-router'

import { useAuth } from '@/hooks/useAuth'
import ForbiddenPage from '@/pages/errors/ForbiddenPage'

/**
 * Route guard. Not logged in -> /login?redirect=<current path>.
 * Logged in with a role outside `allowedRoles` -> Forbidden page.
 * This only hides screens; the backend enforces every permission.
 */
export function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, hasRole } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?redirect=${redirect}`} replace />
  }
  if (allowedRoles && !hasRole(allowedRoles)) {
    return <ForbiddenPage />
  }
  return <Outlet />
}
