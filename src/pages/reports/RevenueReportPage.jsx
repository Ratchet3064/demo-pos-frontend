import { Download, Loader2, Printer, ReceiptText } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'

import { reportApi } from '@/api/reportApi'
import { RevenueProfitChart } from '@/components/charts/RevenueProfitChart'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { MessagePanel } from '@/components/common/MessagePanel'
import { MoneyText } from '@/components/common/MoneyText'
import { PageHeader } from '@/components/common/PageHeader'
import { StatTile } from '@/components/common/StatTile'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useCsvExport, useRevenueReport } from '@/hooks/queries/useReports'
import { cn } from '@/lib/utils'
import { MarginChart } from '@/pages/reports/components/MarginChart'
import { RevenueTable } from '@/pages/reports/components/RevenueTable'
import { TopItemsTable } from '@/pages/reports/components/TopItemsTable'
import { formatDate } from '@/utils/formatDate'
import { formatPercent } from '@/utils/formatPercent'

const PERIODS = [
  { value: 'DAILY', label: 'Daily', unit: 'day', hint: 'last 30 days' },
  { value: 'WEEKLY', label: 'Weekly', unit: 'week (Monday–Sunday)', hint: 'last 12 weeks' },
  { value: 'MONTHLY', label: 'Monthly', unit: 'month', hint: 'last 12 months' },
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Short axis label from a bucket's start date ("2026-12-07"): "07 Dec", or "Dec 26" for months. */
function axisLabel(period, start) {
  const [year, month, day] = start.split('-')
  const name = MONTHS[Number(month) - 1]
  return period === 'MONTHLY' ? `${name} ${year.slice(2)}` : `${day} ${name}`
}

/**
 * /reports/revenue (admin): revenue and profit per day, week or month (spec §4.9.2). Period and
 * range live in the URL; an empty range means the period's default.
 */
export default function RevenueReportPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const period = PERIODS.some((p) => p.value === searchParams.get('period')) ? searchParams.get('period') : 'DAILY'
  const from = searchParams.get('from') ?? ''
  const to = searchParams.get('to') ?? ''

  const setParams = (changes) =>
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
        return next
      },
      { replace: true },
    )

  const params = { period, from, to }
  const reportQuery = useRevenueReport(params)
  const exportCsv = useCsvExport(reportApi.exportRevenue)
  const report = reportQuery.data

  const chartData =
    report?.buckets.map((bucket) => ({
      label: axisLabel(report.period, bucket.start),
      fullLabel: bucket.label,
      revenue: Number(bucket.netRevenue),
      profit: Number(bucket.profit),
      margin: bucket.marginPercent === null ? null : Number(bucket.marginPercent),
      orders: bucket.orders,
    })) ?? []

  return (
    <>
      <PageHeader
        title="Revenue & Profit"
        description={
          report
            ? `${formatDate(report.from)} – ${formatDate(report.to)} · voided orders excluded`
            : 'Voided orders are excluded'
        }
        actions={
          <div className="flex gap-2 print:hidden">
            <Button
              variant="outline"
              onClick={() =>
                exportCsv.mutate(params, { onError: (error) => toast.error(error.message ?? 'Export failed') })
              }
              disabled={exportCsv.isPending || !report}
            >
              {exportCsv.isPending ? <Loader2 className="animate-spin" /> : <Download />}
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => window.print()} disabled={!report}>
              <Printer />
              Print
            </Button>
          </div>
        }
      />

      <Card className="mb-6 print:hidden">
        <CardContent className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Period" className="inline-flex rounded-md border p-0.5">
            {PERIODS.map((p) => (
              <Button
                key={p.value}
                type="button"
                size="sm"
                variant={period === p.value ? 'default' : 'ghost'}
                aria-pressed={period === p.value}
                title={`Default range: ${p.hint}`}
                onClick={() => setParams({ period: p.value === 'DAILY' ? null : p.value, from: null, to: null })}
              >
                {p.label}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="date"
              value={from || report?.from || ''}
              max={to || report?.to || undefined}
              onChange={(e) => setParams({ from: e.target.value })}
              className="w-40"
              aria-label="From date"
            />
            <span className="text-sm text-muted-foreground">to</span>
            <Input
              type="date"
              value={to || report?.to || ''}
              min={from || report?.from || undefined}
              onChange={(e) => setParams({ to: e.target.value })}
              className="w-40"
              aria-label="To date"
            />
            {(from || to) && (
              <Button variant="ghost" size="sm" onClick={() => setParams({ from: null, to: null })}>
                Reset range
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {reportQuery.isPending ? (
        <LoadingState label="Loading report…" />
      ) : reportQuery.isError ? (
        <ErrorState error={reportQuery.error} onRetry={reportQuery.refetch} title="Report could not be loaded" />
      ) : (
        <div className={cn('space-y-6', reportQuery.isFetching && 'opacity-70 transition-opacity')}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 print:grid-cols-3">
            <StatTile label="Net revenue">
              <MoneyText value={report.summary.netRevenue} />
            </StatTile>
            <StatTile label="Profit">
              <MoneyText value={report.summary.profit} />
            </StatTile>
            <StatTile label="Margin">{formatPercent(report.summary.marginPercent)}</StatTile>
            <StatTile label="Orders" note={`${report.summary.itemsSold} items sold`}>
              {report.summary.orders.toLocaleString('en-LK')}
            </StatTile>
            <StatTile label="Discounts" note={<>Gross sales <MoneyText value={report.summary.grossSales} /></>}>
              <MoneyText value={report.summary.discounts} />
            </StatTile>
            <StatTile label="Avg. order value">
              <MoneyText value={report.summary.avgOrderValue} />
            </StatTile>
          </div>

          {report.summary.orders === 0 ? (
            <MessagePanel icon={ReceiptText} title="No sales in this range">
              Choose another period or date range.
            </MessagePanel>
          ) : (
            <Card className="print:break-inside-avoid">
              <CardHeader>
                <CardTitle>Net revenue and profit</CardTitle>
                <CardDescription>Per {PERIODS.find((p) => p.value === report.period).unit}, with the profit margin below.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <RevenueProfitChart data={chartData} />
                <div>
                  <h3 className="mb-2 text-sm font-medium">Profit margin</h3>
                  <MarginChart data={chartData} />
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Breakdown</CardTitle>
              <CardDescription>Every period in the range, including those without sales.</CardDescription>
            </CardHeader>
            <CardContent>
              <RevenueTable buckets={report.buckets} summary={report.summary} />
            </CardContent>
          </Card>

          {report.topItems.length > 0 && (
            <Card className="print:break-inside-avoid">
              <CardHeader>
                <CardTitle>Top 10 items</CardTitle>
                <CardDescription>By net revenue, after order discounts are shared across the lines.</CardDescription>
              </CardHeader>
              <CardContent>
                <TopItemsTable items={report.topItems} />
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </>
  )
}
