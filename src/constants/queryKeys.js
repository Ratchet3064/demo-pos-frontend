// Central TanStack Query keys. Mutations invalidate by these prefixes (architecture §3.6).
export const queryKeys = {
  auth: {
    me: ['auth', 'me'],
  },
  items: {
    all: ['items'],
    list: (params) => ['items', 'list', params],
    detail: (id) => ['items', 'detail', String(id)],
    categories: ['items', 'categories'],
    movements: (id, params) => ['items', 'movements', String(id), params],
    lowStockCount: ['items', 'low-stock-count'],
  },
  customers: {
    all: ['customers'],
    list: (params) => ['customers', 'list', params],
    detail: (id) => ['customers', 'detail', String(id)],
    orders: (id, params) => ['customers', 'orders', String(id), params],
  },
  orders: {
    all: ['orders'],
    list: (params) => ['orders', 'list', params],
    detail: (id) => ['orders', 'detail', String(id)],
  },
  reports: {
    all: ['reports'],
    dashboard: ['reports', 'dashboard'],
    revenue: (params) => ['reports', 'revenue', params],
    lowStock: (params) => ['reports', 'low-stock', params],
  },
  users: {
    all: ['users'],
    list: ['users', 'list'],
  },
  settings: {
    shop: ['settings', 'shop'],
  },
}
