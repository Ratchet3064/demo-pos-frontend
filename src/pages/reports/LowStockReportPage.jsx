import { useState } from 'react'
import { CheckCircle2, Download, Loader2, PackagePlus, Printer } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'

import { reportApi } from '@/api/reportApi'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { MessagePanel } from '@/components/common/MessagePanel'
import { MoneyText } from '@/components/common/MoneyText'
import { PageHeader } from '@/components/common/PageHeader'
import { StockBadge } from '@/components/common/StockBadge'
import { StockAdjustDialog } from '@/components/items/StockAdjustDialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useItemCategories } from '@/hooks/queries/useItems'
import { useCsvExport, useLowStockReport } from '@/hooks/queries/useReports'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utils/formatDate'

const ALL = 'all'

/**
 * /reports/low-stock (admin): active items at or below their reorder level, out-of-stock first
 * (spec §4.9.3). Restock opens the stock adjustment dialog.
 */
export default function LowStockReportPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') ?? ''
  const { data: categories = [] } = useItemCategories()
  const reportQuery = useLowStockReport({ category })
  const exportCsv = useCsvExport(reportApi.exportLowStock)
  const [restockItem, setRestockItem] = useState(null)
  const items = reportQuery.data

  const outOfStock = items?.filter((item) => item.status === 'OUT_OF_STOCK').length ?? 0

  return (
    <>
      <PageHeader
        title="Low Stock"
        description={
          items
            ? `${items.length} item${items.length === 1 ? '' : 's'} to reorder (${outOfStock} out of stock) · ${formatDate(new Date())}`
            : 'Active items at or below their reorder level'
        }
        actions={
          <div className="flex gap-2 print:hidden">
            <Button
              variant="outline"
              onClick={() =>
                exportCsv.mutate({ category }, { onError: (error) => toast.error(error.message ?? 'Export failed') })
              }
              disabled={exportCsv.isPending || !items}
            >
              {exportCsv.isPending ? <Loader2 className="animate-spin" /> : <Download />}
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => window.print()} disabled={!items}>
              <Printer />
              Print
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="space-y-4">
          <div className="print:hidden">
            <Select
              value={category || ALL}
              onValueChange={(v) => setSearchParams(v === ALL ? {} : { category: v }, { replace: true })}
            >
              <SelectTrigger className="md:w-56" aria-label="Category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {category && <p className="hidden text-sm print:block">Category: {category}</p>}

          {reportQuery.isPending ? (
            <LoadingState label="Loading low-stock items…" />
          ) : reportQuery.isError ? (
            <ErrorState error={reportQuery.error} onRetry={reportQuery.refetch} />
          ) : items.length === 0 ? (
            <MessagePanel icon={CheckCircle2} title="Nothing to reorder">
              {category ? `Every active item in ${category} is above its reorder level.` : 'Every active item is above its reorder level.'}
            </MessagePanel>
          ) : (
            <Table className="print:text-xs">
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Category</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Reorder level</TableHead>
                  <TableHead className="text-right">Shortfall</TableHead>
                  <TableHead className="hidden text-right lg:table-cell">Cost price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-28 print:hidden">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="tabular-nums">{item.sku}</TableCell>
                    <TableCell>
                      <Link to={`/items/${item.id}/edit`} className="font-medium hover:underline">
                        {item.name}
                      </Link>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{item.category}</TableCell>
                    <TableCell className={cn('text-right tabular-nums', item.stockQuantity <= 0 && 'font-semibold text-destructive')}>
                      {item.stockQuantity} <span className="text-xs text-muted-foreground">{item.unit}</span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{item.reorderLevel}</TableCell>
                    <TableCell className="text-right tabular-nums">{item.shortfall}</TableCell>
                    <TableCell className="hidden text-right lg:table-cell">
                      <MoneyText value={item.costPrice} />
                    </TableCell>
                    <TableCell>
                      <StockBadge stockQuantity={item.stockQuantity} lowStock />
                    </TableCell>
                    <TableCell className="print:hidden">
                      <Button variant="outline" size="sm" onClick={() => setRestockItem(item)}>
                        <PackagePlus />
                        Restock
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <StockAdjustDialog
        item={restockItem}
        open={restockItem !== null}
        onOpenChange={(open) => !open && setRestockItem(null)}
      />
    </>
  )
}
