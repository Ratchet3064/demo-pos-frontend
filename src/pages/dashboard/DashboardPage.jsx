import { Link } from 'react-router'

import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { NAV_SECTIONS } from '@/constants/navigation'
import { useAuth } from '@/hooks/useAuth'
import { formatDate } from '@/utils/formatDate'

// KPI widgets (spec §4.8) are added with the reports feature; for now the dashboard
// greets the user and links to the areas their role can open.
export default function DashboardPage() {
  const { user, hasRole } = useAuth()

  const shortcuts = NAV_SECTIONS.flatMap((section) => section.items).filter(
    (item) => item.to !== '/' && hasRole(item.roles),
  )

  return (
    <>
      <PageHeader title={`Welcome, ${user?.fullName ?? ''}`} description={`Today is ${formatDate(new Date())}`} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shortcuts.map(({ to, label, description, icon: Icon }) => (
          <Link key={to} to={to} className="rounded-xl focus-visible:outline-2 focus-visible:outline-ring">
            <Card className="h-full transition-colors hover:bg-accent">
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                  <Icon className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-base">{label}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </>
  )
}
