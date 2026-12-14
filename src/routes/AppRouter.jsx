import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'

import { AppLayout } from '@/components/layout/AppLayout'
import { ROLES } from '@/constants/roles'
import LoginPage from '@/pages/auth/LoginPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import NotFoundPage from '@/pages/errors/NotFoundPage'
import ComingSoonPage from '@/pages/placeholder/ComingSoonPage'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

// Route table from spec §8.1. ComingSoonPage marks screens added by later feature branches.
const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          // Any logged-in user
          { index: true, element: <DashboardPage /> },
          { path: 'pos', element: <ComingSoonPage title="POS / Checkout" /> },
          { path: 'orders', element: <ComingSoonPage title="Orders" /> },
          { path: 'orders/:id', element: <ComingSoonPage title="Order details" /> },
          { path: 'items', element: <ComingSoonPage title="Items" /> },
          { path: 'customers', element: <ComingSoonPage title="Customers" /> },
          { path: 'customers/:id', element: <ComingSoonPage title="Customer details" /> },

          // Admin only
          {
            element: <ProtectedRoute allowedRoles={[ROLES.ADMIN]} />,
            children: [
              { path: 'items/new', element: <ComingSoonPage title="New item" /> },
              { path: 'items/:id/edit', element: <ComingSoonPage title="Edit item" /> },
              { path: 'reports/revenue', element: <ComingSoonPage title="Revenue & Profit" /> },
              { path: 'reports/low-stock', element: <ComingSoonPage title="Low Stock" /> },
              { path: 'users', element: <ComingSoonPage title="Users" /> },
              { path: 'settings', element: <ComingSoonPage title="Shop Settings" /> },
            ],
          },

          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
