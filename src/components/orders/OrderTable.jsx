import { Link } from 'react-router'

import { MoneyText } from '@/components/common/MoneyText'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ORDER_STATUS, PAYMENT_METHOD_LABELS } from '@/constants/enums'
import { cn } from '@/lib/utils'
import { formatDateTime } from '@/utils/formatDate'

/**
 * Order summary rows. `showProfit` is for admins (the API leaves profit out for cashiers).
 * `compact` is the narrow list on a customer's page: no customer, cashier or profit columns.
 * `backTo` is where the detail page's back button returns.
 */
export function OrderTable({ orders, showProfit, compact = false, backTo }) {
  const showCustomer = !compact
  const showCashier = !compact
  const showProfitColumn = showProfit && !compact
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order no.</TableHead>
          <TableHead>Date</TableHead>
          {showCustomer && <TableHead>Customer</TableHead>}
          {showCashier && <TableHead className="hidden md:table-cell">Cashier</TableHead>}
          <TableHead className="hidden sm:table-cell">Payment</TableHead>
          <TableHead className="text-right">Total</TableHead>
          {showProfitColumn && <TableHead className="hidden text-right lg:table-cell">Profit</TableHead>}
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => {
          const voided = order.status === ORDER_STATUS.VOIDED
          return (
            <TableRow key={order.id} className={cn(voided && 'text-muted-foreground')}>
              <TableCell>
                <Link
                  to={`/orders/${order.id}`}
                  state={backTo ? { backTo } : undefined}
                  className="font-medium tabular-nums hover:underline"
                >
                  {order.orderNumber}
                </Link>
              </TableCell>
              <TableCell className="tabular-nums whitespace-nowrap">{formatDateTime(order.orderDate)}</TableCell>
              {showCustomer && (
                <TableCell>
                  {order.customerId ? (
                    <Link to={`/customers/${order.customerId}`} className="hover:underline">
                      {order.customerName}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">Walk-in</span>
                  )}
                </TableCell>
              )}
              {showCashier && <TableCell className="hidden md:table-cell">{order.cashierName}</TableCell>}
              <TableCell className="hidden sm:table-cell">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</TableCell>
              <TableCell className="text-right">
                <MoneyText value={order.total} className={cn(voided && 'line-through')} />
              </TableCell>
              {showProfitColumn && (
                <TableCell className="hidden text-right lg:table-cell">
                  {voided ? '—' : <MoneyText value={order.profit} />}
                </TableCell>
              )}
              <TableCell>
                <OrderStatusBadge status={order.status} />
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
