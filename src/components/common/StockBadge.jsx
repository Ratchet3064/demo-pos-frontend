import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

/** Stock status (spec §4.9.3): Out of stock (red), Low (amber), In stock. */
export function StockBadge({ stockQuantity, lowStock, className }) {
  if (stockQuantity <= 0) {
    return (
      <Badge variant="destructive" className={className}>
        Out of stock
      </Badge>
    )
  }
  if (lowStock) {
    return (
      <Badge variant="outline" className={cn('border-amber-300 bg-amber-50 text-amber-800', className)}>
        Low
      </Badge>
    )
  }
  return (
    <Badge variant="secondary" className={className}>
      In stock
    </Badge>
  )
}
