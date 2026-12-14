import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'

import { AppLayout } from '@/components/layout/AppLayout'
import { ROLES } from '@/constants/roles'
import LoginPage from '@/pages/auth/LoginPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import NotFoundPage from '@/pages/errors/NotFoundPage'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

/** Code-split a page: its JS is downloaded the first time the route is opened. */
const page = (load) => async () => ({ Component: (await load()).default })

// Route table from spec §8.1.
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
          { path: 'pos', lazy: page(() => import('@/pages/pos/PosPage')) },
          { path: 'orders', lazy: page(() => import('@/pages/orders/OrderListPage')) },
          { path: 'orders/:id', lazy: page(() => import('@/pages/orders/OrderDetailPage')) },
          { path: 'orders/:id/receipt', lazy: page(() => import('@/pages/orders/ReceiptPrintPage')) },
          { path: 'items', lazy: page(() => import('@/pages/items/ItemListPage')) },
          { path: 'customers', lazy: page(() => import('@/pages/customers/CustomerListPage')) },
          { path: 'customers/:id', lazy: page(() => import('@/pages/customers/CustomerDetailPage')) },

          // Admin only
          {
            element: <ProtectedRoute allowedRoles={[ROLES.ADMIN]} />,
            children: [
              { path: 'items/new', lazy: page(() => import('@/pages/items/ItemFormPage')) },
              { path: 'items/:id/edit', lazy: page(() => import('@/pages/items/ItemFormPage')) },
              { path: 'reports/revenue', lazy: page(() => import('@/pages/reports/RevenueReportPage')) },
              { path: 'reports/low-stock', lazy: page(() => import('@/pages/reports/LowStockReportPage')) },
              { path: 'users', lazy: page(() => import('@/pages/users/UserListPage')) },
              { path: 'settings', lazy: page(() => import('@/pages/settings/ShopSettingsPage')) },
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
