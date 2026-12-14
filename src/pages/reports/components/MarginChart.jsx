import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { CHROME, SERIES } from '@/components/charts/chartTheme'
import { formatPercent } from '@/utils/formatPercent'

function MarginTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-medium">{point.fullLabel}</p>
      <p className="mt-1 flex justify-between gap-4">
        <span className="text-muted-foreground">Margin</span>
        <span className="tabular-nums">{formatPercent(point.margin)}</span>
      </p>
    </div>
  )
}

/**
 * Profit margin % per period. Its own chart (not a second axis on the revenue chart): the two
 * measures have different scales. Periods without revenue have no margin and leave a gap.
 */
export function MarginChart({ data, height = 160 }) {
  return (
    <div style={{ height }} role="img" aria-label="Profit margin per period. The values are in the table below.">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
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
            tickFormatter={(v) => `${v}%`}
            tickLine={false}
            axisLine={false}
            tick={{ fill: CHROME.tick, fontSize: 12 }}
            width={56}
            domain={[0, 'auto']}
            allowDecimals={false}
          />
          <Tooltip content={<MarginTooltip />} cursor={{ stroke: CHROME.axis }} isAnimationActive={false} />
          <Line
            type="linear"
            dataKey="margin"
            stroke={SERIES.margin}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            dot={data.length <= 31 ? { r: 4, fill: SERIES.margin, stroke: CHROME.surface, strokeWidth: 2 } : false}
            activeDot={{ r: 5, fill: SERIES.margin, stroke: CHROME.surface, strokeWidth: 2 }}
            connectNulls={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
