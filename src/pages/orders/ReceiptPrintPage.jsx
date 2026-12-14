import { useEffect } from 'react'
import { ArrowLeft, Printer, ShoppingCart } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'

import { Receipt } from '@/components/receipt/Receipt'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { Button } from '@/components/ui/button'
import { useOrder } from '@/hooks/queries/useOrders'
import { useShopSettings } from '@/hooks/queries/useShopSettings'

/**
 * /orders/:id/receipt: the bill on screen with a Print button (spec §4.7). Shown right after a
 * sale; printing hides everything except the bill.
 */
export default function ReceiptPrintPage() {
  const { id } = useParams()
  const { state } = useLocation()
  const fromCheckout = Boolean(state?.fromCheckout)
  const orderQuery = useOrder(id)
  const shopQuery = useShopSettings()

  // Only the bill is printed: the class turns on the receipt print rules in index.css.
  useEffect(() => {
    document.body.classList.add('receipt-print')
    return () => document.body.classList.remove('receipt-print')
  }, [])

  if (orderQuery.isPending || shopQuery.isPending) {
    return <LoadingState label="Loading bill…" />
  }
  if (orderQuery.isError) {
    return <ErrorState error={orderQuery.error} onRetry={orderQuery.refetch} title="Bill could not be loaded" />
  }

  const order = orderQuery.data
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{fromCheckout ? 'Sale completed' : 'Bill'}</h1>
          <p className="text-sm text-muted-foreground">{order.orderNumber}</p>
        </div>
        <div className="flex gap-2">
          {fromCheckout ? (
            <Button variant="outline" asChild>
              <Link to="/pos">
                <ShoppingCart />
                New sale
              </Link>
            </Button>
          ) : (
            <Button variant="outline" asChild>
              <Link to={`/orders/${order.id}`}>
                <ArrowLeft />
                Back
              </Link>
            </Button>
          )}
          <Button onClick={() => window.print()} autoFocus>
            <Printer />
            Print bill
          </Button>
        </div>
      </div>

      <Receipt order={order} shop={shopQuery.data} className="rounded-md border shadow-sm print:rounded-none print:border-0 print:shadow-none" />
    </div>
  )
}
