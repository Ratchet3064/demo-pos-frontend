import {
  BarChart3,
  LayoutDashboard,
  Package,
  PackageX,
  ReceiptText,
  Settings,
  ShoppingCart,
  UserCog,
  Users,
} from 'lucide-react'

import { ROLES } from '@/constants/roles'

const ANY = [ROLES.ADMIN, ROLES.CASHIER]
const ADMIN_ONLY = [ROLES.ADMIN]

/** Sidebar sections. `roles` hides links a user cannot open (the backend still enforces access). */
export const NAV_SECTIONS = [
  {
    title: 'Sales',
    items: [
      { to: '/', label: 'Dashboard', description: 'Today at a glance', icon: LayoutDashboard, roles: ANY, end: true },
      { to: '/pos', label: 'POS / Checkout', description: 'Sell items and print bills', icon: ShoppingCart, roles: ANY },
      { to: '/orders', label: 'Orders', description: 'Order history and reprints', icon: ReceiptText, roles: ANY },
    ],
  },
  {
    title: 'Catalogue',
    items: [
      { to: '/items', label: 'Items', description: 'Products, prices and stock', icon: Package, roles: ANY },
      { to: '/customers', label: 'Customers', description: 'Customer details and history', icon: Users, roles: ANY },
    ],
  },
  {
    title: 'Reports',
    items: [
      { to: '/reports/revenue', label: 'Revenue & Profit', description: 'Daily, weekly and monthly reports', icon: BarChart3, roles: ADMIN_ONLY },
      { to: '/reports/low-stock', label: 'Low Stock', description: 'Items to reorder', icon: PackageX, roles: ADMIN_ONLY },
    ],
  },
  {
    title: 'Administration',
    items: [
      { to: '/users', label: 'Users', description: 'Staff accounts and roles', icon: UserCog, roles: ADMIN_ONLY },
      { to: '/settings', label: 'Shop Settings', description: 'Shop details on the bill', icon: Settings, roles: ADMIN_ONLY },
    ],
  },
]
