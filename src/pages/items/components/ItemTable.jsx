import { MoreHorizontal, PackagePlus, Pencil, Power, PowerOff } from 'lucide-react'
import { Link } from 'react-router'

import { MoneyText } from '@/components/common/MoneyText'
import { StatusBadge } from '@/components/common/StatusBadge'
import { StockBadge } from '@/components/common/StockBadge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

function formatMargin(margin) {
  return margin === null || margin === undefined ? '—' : `${Number(margin).toFixed(2)}%`
}

/**
 * Item rows. Cost, margin, status and actions are only shown to admins (the API does not send
 * cost data to cashiers anyway).
 */
export function ItemTable({ items, isAdmin, onAdjustStock, onToggleStatus }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-28">SKU</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Category</TableHead>
          {isAdmin && <TableHead className="text-right">Cost</TableHead>}
          <TableHead className="text-right">Price</TableHead>
          {isAdmin && <TableHead className="text-right">Margin</TableHead>}
          <TableHead className="text-right">Stock</TableHead>
          {isAdmin && <TableHead>Status</TableHead>}
          {isAdmin && <TableHead className="w-12"><span className="sr-only">Actions</span></TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id} className={cn(!item.active && 'text-muted-foreground')}>
            <TableCell className="font-mono text-xs">{item.sku}</TableCell>
            <TableCell>
              {isAdmin ? (
                <Link to={`/items/${item.id}/edit`} className="font-medium hover:underline">
                  {item.name}
                </Link>
              ) : (
                <span className="font-medium">{item.name}</span>
              )}
            </TableCell>
            <TableCell>{item.category ?? '—'}</TableCell>
            {isAdmin && (
              <TableCell className="text-right">
                <MoneyText value={item.costPrice} />
              </TableCell>
            )}
            <TableCell className="text-right">
              <MoneyText value={item.sellingPrice} />
            </TableCell>
            {isAdmin && (
              <TableCell className={cn('text-right tabular-nums', item.marginPercent < 0 && 'text-destructive')}>
                {formatMargin(item.marginPercent)}
              </TableCell>
            )}
            <TableCell className="text-right">
              <div className="flex items-center justify-end gap-2">
                <span className="tabular-nums">
                  {item.stockQuantity} <span className="text-xs text-muted-foreground">{item.unit}</span>
                </span>
                <StockBadge stockQuantity={item.stockQuantity} lowStock={item.lowStock} />
              </div>
            </TableCell>
            {isAdmin && (
              <TableCell>
                <StatusBadge active={item.active} />
              </TableCell>
            )}
            {isAdmin && (
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label={`Actions for ${item.name}`}>
                      <MoreHorizontal />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link to={`/items/${item.id}/edit`}>
                        <Pencil />
                        Edit
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => onAdjustStock(item)}>
                      <PackagePlus />
                      Adjust stock
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant={item.active ? 'destructive' : 'default'}
                      onSelect={() => onToggleStatus(item)}
                    >
                      {item.active ? <PowerOff /> : <Power />}
                      {item.active ? 'Deactivate' : 'Activate'}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
