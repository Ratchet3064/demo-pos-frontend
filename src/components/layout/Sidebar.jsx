import { Store } from 'lucide-react'
import { NavLink } from 'react-router'

import { Badge } from '@/components/ui/badge'
import { NAV_SECTIONS } from '@/constants/navigation'
import { useLowStockCount } from '@/hooks/queries/useItems'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

const LOW_STOCK_PATH = '/reports/low-stock'

/** Role-aware navigation with the low-stock count badge (admins). `onNavigate` closes the mobile drawer. */
export function Sidebar({ onNavigate }) {
  const { hasRole } = useAuth()
  const { data: lowStockCount = 0 } = useLowStockCount()

  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => hasRole(item.roles)),
  })).filter((section) => section.items.length > 0)

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Store className="size-4" />
        </div>
        <span className="font-semibold">Demo POS</span>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto p-3">
        {sections.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="px-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {section.title}
            </p>
            {section.items.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors',
                    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                    isActive && 'bg-sidebar-accent font-medium text-sidebar-accent-foreground',
                  )
                }
              >
                <Icon className="size-4" />
                {label}
                {to === LOW_STOCK_PATH && lowStockCount > 0 && (
                  <Badge variant="destructive" className="ml-auto tabular-nums" aria-label={`${lowStockCount} low-stock items`}>
                    {lowStockCount}
                  </Badge>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </div>
  )
}
