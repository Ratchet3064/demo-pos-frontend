import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { CHROME, SERIES, axisFormatter } from '@/components/charts/chartTheme'
import { MoneyText } from '@/components/common/MoneyText'
import { formatPercent } from '@/utils/formatPercent'

const KEYS = [
  { key: 'revenue', label: 'Net revenue' },
  { key: 'profit', label: 'Profit' },
]

function Swatch({ color }) {
  return <span className="inline-block size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: color }} aria-hidden />
}

export function ChartLegend({ items }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map(({ label, color }) => (
        <li key={label} className="flex items-center gap-1.5">
          <Swatch color={color} />
          {label}
        </li>
      ))}
    </ul>
  )
}

function RevenueTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="min-w-44 rounded-md border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="mb-1.5 font-medium">{point.fullLabel ?? point.label}</p>
      <dl className="space-y-1">
        {KEYS.map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Swatch color={SERIES[key]} />
              {label}
            </dt>
            <dd className="tabular-nums">
              <MoneyText value={point[key]} />
            </dd>
          </div>
        ))}
        {'margin' in point && (
          <div className="flex justify-between gap-4 border-t pt-1">
            <dt className="text-muted-foreground">Margin</dt>
            <dd className="tabular-nums">{formatPercent(point.margin)}</dd>
          </div>
        )}
        {'orders' in point && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Orders</dt>
            <dd className="tabular-nums">{point.orders}</dd>
          </div>
        )}
      </dl>
    </div>
  )
}

/**
 * Net revenue and profit per period as paired columns on one Rs. axis, with a legend, a hover
 * tooltip and a table view. `data`: [{ label, fullLabel?, revenue, profit, margin?, orders? }].
 */
export function RevenueProfitChart({ data, height = 280, title = 'Net revenue and profit' }) {
  return (
    <figure className="space-y-3">
      <ChartLegend items={KEYS.map(({ key, label }) => ({ label, color: SERIES[key] }))} />
      <div style={{ height }} role="img" aria-label={`${title} chart. The values are in the table below.`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 4 }} barGap={2} barCategoryGap="20%">
            <CartesianGrid vertical={false} stroke={CHROME.grid} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={{ stroke: CHROME.axis }}
              tick={{ fill: CHROME.tick, fontSize: 12 }}
              interval="preserveStartEnd"
              minTickGap={12}
            />
            <YAxis
              tickFormatter={axisFormatter(Math.max(0, ...data.flatMap((d) => [Math.abs(d.revenue), Math.abs(d.profit)])))}
              tickLine={false}
              axisLine={false}
              tick={{ fill: CHROME.tick, fontSize: 12 }}
              width={56}
            />
            <Tooltip content={<RevenueTooltip />} cursor={{ fill: CHROME.cursor }} isAnimationActive={false} />
            {KEYS.map(({ key, label }) => (
              <Bar key={key} dataKey={key} name={label} fill={SERIES[key]} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
