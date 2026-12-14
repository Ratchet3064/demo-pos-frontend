import { useState } from 'react'
import { ReceiptText, ShoppingCart } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'

import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { MessagePanel } from '@/components/common/MessagePanel'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { OrderTable } from '@/components/orders/OrderTable'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useOrders } from '@/hooks/queries/useOrders'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import { OrderFilters } from '@/pages/orders/components/OrderFilters'

const PAGE_SIZE = 20
const FILTER_KEYS = ['from', 'to', 'cashierId', 'paymentMethod', 'status']

/**
 * /orders: order history with filters (spec FR-ORD-1). Admins see every order with profit;
 * a cashier sees only their own sales of today.
 */
export default function OrderListPage() {
  const { isAdmin } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  // Filters and page live in the URL so a filtered list survives a refresh or a trip to an order.
  const page = Math.max(Number(searchParams.get('page') ?? 0), 0)
  const filters = Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) ?? '']))
  const [searchText, setSearchText] = useState(searchParams.get('orderNumber') ?? '')
  const orderNumber = useDebounce(searchText.trim())

  const updateParams = (changes) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        Object.entries(changes).forEach(([key, value]) =>
          value === null || value === '' || value === undefined ? next.delete(key) : next.set(key, String(value)),
        )
        if (!('page' in changes)) next.delete('page')
        return next
      },
      { replace: true },
    )
  }

  const ordersQuery = useOrders({
    ...(isAdmin ? filters : { paymentMethod: filters.paymentMethod, status: filters.status }),
    orderNumber,
    page,
    size: PAGE_SIZE,
  })

  const data = ordersQuery.data
  const hasFilters = Boolean(orderNumber || Object.values(filters).some(Boolean))
  const listUrl = `/orders${searchParams.size ? `?${searchParams}` : ''}`

  return (
    <>
      <PageHeader
        title="Orders"
        description={isAdmin ? 'All sales, newest first' : 'Your sales today, newest first'}
        actions={
          <Button asChild>
            <Link to="/pos">
              <ShoppingCart />
              New sale
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4">
          <OrderFilters
            filters={filters}
            search={searchText}
            onSearchChange={(value) => {
              setSearchText(value)
              updateParams({ orderNumber: value.trim() || null })
            }}
            onChange={updateParams}
            onClear={() => {
              setSearchText('')
              setSearchParams({}, { replace: true })
            }}
            isAdmin={isAdmin}
          />

          {ordersQuery.isPending ? (
            <LoadingState label="Loading orders…" />
          ) : ordersQuery.isError ? (
            <ErrorState error={ordersQuery.error} onRetry={ordersQuery.refetch} />
          ) : data.content.length === 0 ? (
            <MessagePanel icon={ReceiptText} title={hasFilters ? 'No matching orders' : 'No orders yet'}>
              {hasFilters
                ? 'Try a different order number or clear the filters.'
                : isAdmin
                  ? 'Completed sales will appear here.'
                  : 'Your sales from today will appear here.'}
            </MessagePanel>
          ) : (
            <>
              <OrderTable orders={data.content} showProfit={isAdmin} backTo={listUrl} />
              <Pagination
                page={data.page}
                size={data.size}
                totalPages={data.totalPages}
                totalElements={data.totalElements}
                itemLabel="orders"
                onPageChange={(p) => updateParams({ page: p || null })}
              />
            </>
          )}
        </CardContent>
      </Card>
    </>
  )
}
