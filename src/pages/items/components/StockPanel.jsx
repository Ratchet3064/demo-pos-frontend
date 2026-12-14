import { useState } from 'react'
import { PackagePlus } from 'lucide-react'

import { StockBadge } from '@/components/common/StockBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StockAdjustDialog } from '@/pages/items/components/StockAdjustDialog'

/** Current stock of one item, with the Adjust stock action. */
export function StockPanel({ item }) {
  const [open, setOpen] = useState(false)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stock</CardTitle>
        <CardDescription>Stock changes only through adjustments, so each one is logged.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-3xl font-semibold tabular-nums">{item.stockQuantity}</p>
            <p className="text-sm text-muted-foreground">
              {item.unit} in stock · reorder at {item.reorderLevel}
            </p>
          </div>
          <StockBadge stockQuantity={item.stockQuantity} lowStock={item.lowStock} />
        </div>
        <Button className="w-full" variant="outline" onClick={() => setOpen(true)}>
          <PackagePlus />
          Adjust stock
        </Button>
      </CardContent>
      <StockAdjustDialog item={item} open={open} onOpenChange={setOpen} />
    </Card>
  )
}
