import { useState } from 'react'
import { ArrowLeft, Ban, Printer } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'

import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { MoneyText } from '@/components/common/MoneyText'
import { PageHeader } from '@/components/common/PageHeader'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DISCOUNT_TYPES, ORDER_STATUS, PAYMENT_METHOD_LABELS, PAYMENT_METHODS } from '@/constants/enums'
import { useOrder } from '@/hooks/queries/useOrders'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { VoidOrderDialog } from '@/pages/orders/components/VoidOrderDialog'
import { formatDateTime } from '@/utils/formatDate'
import { formatPhone } from '@/utils/formatPhone'

function Row({ label, children, className }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', className)}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  )
}

function discountLabel(order) {
  if (order.discountType === DISCOUNT_TYPES.PERCENTAGE) return `Discount (${Number(order.discountValue)}%)`
  return 'Discount'
}

/**
 * /orders/:id: everything about one sale, with Reprint bill for anyone and Void for an admin
 * (spec FR-ORD-2, FR-ORD-3). Cost, profit and margin come only in an admin's response.
 */
export default function OrderDetailPage() {
  const { id } = useParams()
  const { state } = useLocation()
  const { isAdmin } = useAuth()
  const orderQuery = useOrder(id)
  const [voiding, setVoiding] = useState(false)

  const backTo = state?.backTo ?? '/orders'
  const backButton = (
    <Button variant="outline" asChild>
      <Link to={backTo}>
        <ArrowLeft />
        {backTo.startsWith('/customers') ? 'Back to customer' : 'Back to orders'}
      </Link>
    </Button>
  )

  if (orderQuery.isPending) {
    return <LoadingState label="Loading order…" />
  }
  if (orderQuery.isError) {
    return <ErrorState error={orderQuery.error} onRetry={orderQuery.refetch} title="Order could not be loaded" />
  }

  const order = orderQuery.data
  const voided = order.status === ORDER_STATUS.VOIDED
  const hasDiscount = Number(order.discountAmount) > 0
  const showCost = order.profit !== undefined

  return (
    <>
      <PageHeader
        title={`Order ${order.orderNumber}`}
        description={formatDateTime(order.orderDate)}
        actions={
          <>
            {backButton}
            <Button variant="outline" asChild>
              <Link to={`/orders/${order.id}/receipt`}>
                <Printer />
                Reprint bill
              </Link>
            </Button>
            {isAdmin && !voided && (
              <Button variant="destructive" onClick={() => setVoiding(true)}>
                <Ban />
                Void order
              </Button>
            )}
          </>
        }
      />

      {voided && (
        <Alert variant="destructive" className="mb-6">
          <Ban />
          <AlertTitle>This order was voided</AlertTitle>
          <AlertDescription>
            <p>
              By {order.voidedByName} on {formatDateTime(order.voidedAt)}. Its stock was returned and it is left
              out of reports.
            </p>
            <p>
              <span className="font-medium">Reason:</span> {order.voidReason}
            </p>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>
              Items{' '}
              <span className="text-sm font-normal text-muted-foreground">
                · {order.itemCount} {order.itemCount === 1 ? 'unit' : 'units'}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit price</TableHead>
                  <TableHead className="text-right">Line total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.lines.map((line) => (
                  <TableRow key={line.id}>
                    <TableCell>
                      <p className="font-medium">{line.itemName}</p>
                      <p className="text-xs text-muted-foreground">{line.sku}</p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{line.quantity}</TableCell>
                    <TableCell className="text-right">
                      <MoneyText value={line.unitPrice} />
                    </TableCell>
                    <TableCell className="text-right">
                      <MoneyText value={line.lineTotal} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <CardTitle>Summary</CardTitle>
              <OrderStatusBadge status={order.status} />
            </CardHeader>
            <CardContent>
              <dl className="space-y-2 text-sm">
                <Row label="Subtotal">
                  <MoneyText value={order.subtotal} />
                </Row>
                {hasDiscount && (
                  <Row label={discountLabel(order)}>
                    <MoneyText value={-order.discountAmount} className="text-foreground" />
                  </Row>
                )}
                {order.discountNote && <p className="text-xs text-muted-foreground">{order.discountNote}</p>}
                <Separator />
                <Row label="Total" className="text-base font-semibold [&_dt]:text-foreground">
                  <MoneyText value={order.total} />
                </Row>
                <Separator />
                <Row label="Payment">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</Row>
                {order.paymentMethod === PAYMENT_METHODS.CASH ? (
                  <>
                    <Row label="Cash received">
                      <MoneyText value={order.amountTendered} />
                    </Row>
                    <Row label="Change">
                      <MoneyText value={order.changeAmount} />
                    </Row>
                  </>
                ) : (
                  order.cardReference && <Row label="Card reference">****{order.cardReference.slice(-4)}</Row>
                )}
                {showCost && (
                  <>
                    <Separator />
                    <Row label="Cost">
                      <MoneyText value={order.totalCost} />
                    </Row>
                    <Row label="Profit">
                      <MoneyText value={order.profit} />
                    </Row>
                    <Row label="Margin">
                      <span className="tabular-nums">{Number(order.marginPercent).toFixed(2)}%</span>
                    </Row>
                  </>
                )}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sale</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2 text-sm">
                <Row label="Customer">
                  {order.customer ? (
                    <Link to={`/customers/${order.customer.id}`} className="font-medium hover:underline">
                      {order.customer.name}
                      <span className="block text-xs font-normal text-muted-foreground tabular-nums">
                        {formatPhone(order.customer.phone)}
                      </span>
                    </Link>
                  ) : (
                    'Walk-in'
                  )}
                </Row>
                <Row label="Cashier">{order.cashierName}</Row>
                <Row label="Date">{formatDateTime(order.orderDate)}</Row>
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>

      {isAdmin && <VoidOrderDialog order={order} open={voiding} onOpenChange={setVoiding} />}
    </>
  )
}
