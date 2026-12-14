import { useState } from 'react'

import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { Pagination } from '@/components/common/Pagination'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { STOCK_MOVEMENT_LABELS } from '@/constants/enums'
import { useStockMovements } from '@/hooks/queries/useItems'
import { cn } from '@/lib/utils'
import { formatDateTime } from '@/utils/formatDate'

const PAGE_SIZE = 10

/** Stock movement history of one item, newest first. */
export function StockMovementTable({ itemId }) {
  const [page, setPage] = useState(0)
  const query = useStockMovements(itemId, { page, size: PAGE_SIZE })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stock history</CardTitle>
        <CardDescription>Every change to this item&apos;s stock, newest first.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {query.isPending ? (
          <LoadingState label="Loading history…" />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={query.refetch} />
        ) : query.data.content.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No stock changes yet.</p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Change</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead>Reference / note</TableHead>
                  <TableHead>By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.content.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="whitespace-nowrap">{formatDateTime(m.createdAt)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{STOCK_MOVEMENT_LABELS[m.type] ?? m.type}</Badge>
                    </TableCell>
                    <TableCell
                      className={cn(
                        'text-right font-medium tabular-nums',
                        m.changeQty > 0 ? 'text-emerald-700' : 'text-destructive',
                      )}
                    >
                      {m.changeQty > 0 ? `+${m.changeQty}` : m.changeQty}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{m.balanceAfter}</TableCell>
                    <TableCell className="max-w-64 truncate" title={m.reference ?? ''}>
                      {m.reference ?? '—'}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{m.performedBy}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Pagination
              page={query.data.page}
              size={query.data.size}
              totalPages={query.data.totalPages}
              totalElements={query.data.totalElements}
              onPageChange={setPage}
              itemLabel="changes"
            />
          </>
        )}
      </CardContent>
    </Card>
  )
}
