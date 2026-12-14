import { PackageX, ReceiptText, ShoppingCart, TrendingUp, Wallet } from 'lucide-react'
import { Link } from 'react-router'

import { RevenueProfitChart } from '@/components/charts/RevenueProfitChart'
import { ErrorState } from '@/components/common/ErrorState'
import { MoneyText } from '@/components/common/MoneyText'
import { PageHeader } from '@/components/common/PageHeader'
import { StatTile } from '@/components/common/StatTile'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { NAV_SECTIONS } from '@/constants/navigation'
import { useDashboard } from '@/hooks/queries/useReports'
import { useAuth } from '@/hooks/useAuth'
import { formatDate } from '@/utils/formatDate'
import { formatPercent } from '@/utils/formatPercent'

function Last7DaysTable({ days }) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Show as table</summary>
      <Table className="mt-2">
        <TableHeader>
          <TableRow>
            <TableHead>Day</TableHead>
            <TableHead className="text-right">Net revenue</TableHead>
            <TableHead className="text-right">Profit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {days.map((day) => (
            <TableRow key={day.date}>
              <TableCell>{formatDate(day.date)}</TableCell>
              <TableCell className="text-right">
                <MoneyText value={day.revenue} />
              </TableCell>
              <TableCell className="text-right">
                <MoneyText value={day.profit} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </details>
  )
}

/**
 * Today at a glance (spec §4.8). Everyone sees today's revenue, order count and the low-stock
 * count; profit, margin and the 7-day chart are admin-only (the API leaves them out for a cashier).
 */
export default function DashboardPage() {
  const { user, isAdmin, hasRole } = useAuth()
  const dashboardQuery = useDashboard()
  const data = dashboardQuery.data

  const shortcuts = NAV_SECTIONS.flatMap((section) => section.items).filter(
    (item) => item.to !== '/' && hasRole(item.roles),
  )

  return (
    <>
      <PageHeader
        title={`Welcome, ${user?.fullName ?? ''}`}
        description={`Today is ${formatDate(new Date())}`}
        actions={
          <Button asChild>
            <Link to="/pos">
              <ShoppingCart />
              New sale
            </Link>
          </Button>
        }
      />

      {dashboardQuery.isError ? (
        <ErrorState error={dashboardQuery.error} onRetry={dashboardQuery.refetch} title="Today's figures could not be loaded" />
      ) : (
        <div className="space-y-6">
          <div className={isAdmin ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4' : 'grid gap-4 sm:grid-cols-3'}>
            {dashboardQuery.isPending ? (
              Array.from({ length: isAdmin ? 4 : 3 }, (_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
            ) : (
              <>
                <StatTile label="Today's net revenue" icon={Wallet}>
                  <MoneyText value={data.todayRevenue} />
                </StatTile>
                <StatTile label="Today's orders" icon={ReceiptText} note={<Link to="/orders" className="hover:underline">View orders</Link>}>
                  {data.todayOrders}
                </StatTile>
                {isAdmin && (
                  <StatTile label="Today's profit" icon={TrendingUp} note={`Margin ${formatPercent(data.todayMarginPercent)}`}>
                    <MoneyText value={data.todayProfit} />
                  </StatTile>
                )}
                <StatTile
                  label="Low-stock items"
                  icon={PackageX}
                  note={
                    isAdmin ? (
                      <Link to="/reports/low-stock" className="hover:underline">
                        Open the low-stock report
                      </Link>
                    ) : (
                      'At or below their reorder level'
                    )
                  }
                >
                  <span className={data.lowStockCount > 0 ? 'text-destructive' : undefined}>{data.lowStockCount}</span>
                </StatTile>
              </>
            )}
          </div>

          {isAdmin && (
            <Card>
              <CardHeader>
                <CardTitle>Last 7 days</CardTitle>
                <CardDescription>Net revenue and profit per day, voided orders excluded.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {dashboardQuery.isPending ? (
                  <Skeleton className="h-64" />
                ) : (
                  <>
                    <RevenueProfitChart
                      data={data.last7Days.map((day) => ({
                        label: day.label,
                        fullLabel: formatDate(day.date),
                        revenue: Number(day.revenue),
                        profit: Number(day.profit),
                      }))}
                      height={240}
                    />
                    <Last7DaysTable days={data.last7Days} />
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <h2 className="mt-8 mb-3 text-sm font-medium text-muted-foreground">Go to</h2>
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
