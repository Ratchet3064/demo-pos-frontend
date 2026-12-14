import { Badge } from '@/components/ui/badge'
import { ORDER_STATUS } from '@/constants/enums'

/** Completed / Voided status of an order. */
export function OrderStatusBadge({ status }) {
  return status === ORDER_STATUS.VOIDED ? (
    <Badge variant="outline" className="border-red-300 bg-red-50 text-red-800">
      Voided
    </Badge>
  ) : (
    <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-800">
      Completed
    </Badge>
  )
}
