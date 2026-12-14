import { MoneyText } from '@/components/common/MoneyText'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { formatPercent } from '@/utils/formatPercent'

const MONEY_COLUMNS = [
  { key: 'grossSales', label: 'Gross sales', className: 'hidden xl:table-cell' },
  { key: 'discounts', label: 'Discounts', className: 'hidden lg:table-cell' },
  { key: 'netRevenue', label: 'Net revenue' },
  { key: 'cogs', label: 'COGS', className: 'hidden lg:table-cell' },
  { key: 'profit', label: 'Profit' },
]

function Cells({ row }) {
  return (
    <>
      <TableCell className="text-right tabular-nums">{row.orders}</TableCell>
      {MONEY_COLUMNS.map(({ key, className }) => (
        <TableCell key={key} className={cn('text-right', className)}>
          <MoneyText value={row[key]} />
        </TableCell>
      ))}
      <TableCell className="text-right tabular-nums">{formatPercent(row.marginPercent)}</TableCell>
      <TableCell className="hidden text-right md:table-cell">
        <MoneyText value={row.avgOrderValue} />
      </TableCell>
      <TableCell className="hidden text-right tabular-nums md:table-cell">{row.itemsSold}</TableCell>
    </>
  )
}

/** One row per period with every metric of spec §4.9.1, plus the totals row. */
export function RevenueTable({ buckets, summary }) {
  return (
    <Table className="print:text-xs">
      <TableHeader>
        <TableRow>
          <TableHead>Period</TableHead>
          <TableHead className="text-right">Orders</TableHead>
          {MONEY_COLUMNS.map(({ key, label, className }) => (
            <TableHead key={key} className={cn('text-right', className)}>
              {label}
            </TableHead>
          ))}
          <TableHead className="text-right">Margin</TableHead>
          <TableHead className="hidden text-right md:table-cell">Avg. order</TableHead>
          <TableHead className="hidden text-right md:table-cell">Items sold</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {buckets.map((row) => (
          <TableRow key={row.start} className={cn(row.orders === 0 && 'text-muted-foreground')}>
            <TableCell className="whitespace-nowrap">{row.label}</TableCell>
            <Cells row={row} />
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow className="font-semibold">
          <TableCell>Total</TableCell>
          <Cells row={summary} />
        </TableRow>
      </TableFooter>
    </Table>
  )
}
