import { Link } from 'react-router'

import { MoneyText } from '@/components/common/MoneyText'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatPercent } from '@/utils/formatPercent'

/** Top 10 items by net revenue (after order discounts are shared across lines). */
export function TopItemsTable({ items }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10">#</TableHead>
          <TableHead>Item</TableHead>
          <TableHead className="text-right">Qty sold</TableHead>
          <TableHead className="text-right">Revenue</TableHead>
          <TableHead className="text-right">Profit</TableHead>
          <TableHead className="text-right">Margin</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item, index) => (
          <TableRow key={item.itemId}>
            <TableCell className="text-muted-foreground tabular-nums">{index + 1}</TableCell>
            <TableCell>
              <Link to={`/items/${item.itemId}/edit`} className="font-medium hover:underline">
                {item.name}
              </Link>
              <p className="text-xs text-muted-foreground">{item.sku}</p>
            </TableCell>
            <TableCell className="text-right tabular-nums">{item.quantitySold}</TableCell>
            <TableCell className="text-right">
              <MoneyText value={item.revenue} />
            </TableCell>
            <TableCell className="text-right">
              <MoneyText value={item.profit} />
            </TableCell>
            <TableCell className="text-right tabular-nums">{formatPercent(item.marginPercent)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
