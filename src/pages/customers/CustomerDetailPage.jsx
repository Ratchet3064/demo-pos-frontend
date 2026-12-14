import { useState } from 'react'
import { ArrowLeft, Mail, MapPin, Pencil, Phone, Power, PowerOff, ReceiptText } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { CustomerFormDialog } from '@/components/customers/CustomerFormDialog'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { MessagePanel } from '@/components/common/MessagePanel'
import { MoneyText } from '@/components/common/MoneyText'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { StatusBadge } from '@/components/common/StatusBadge'
import { OrderTable } from '@/components/orders/OrderTable'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useCustomer } from '@/hooks/queries/useCustomers'
import { useCustomerOrders } from '@/hooks/queries/useOrders'
import { useAuth } from '@/hooks/useAuth'
import { CustomerStatusDialog } from '@/pages/customers/components/CustomerStatusDialog'
import { formatDate } from '@/utils/formatDate'
import { formatPhone } from '@/utils/formatPhone'

function ContactRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="break-words">{children ?? <span className="text-muted-foreground">—</span>}</p>
      </div>
    </div>
  )
}

function Stat({ label, children }) {
  return (
    <Card>
      <CardContent>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums">{children}</p>
      </CardContent>
    </Card>
  )
}

const ORDERS_PAGE_SIZE = 10

function CustomerOrders({ customer }) {
  const [page, setPage] = useState(0)
  const ordersQuery = useCustomerOrders(customer.id, { page, size: ORDERS_PAGE_SIZE })

  if (ordersQuery.isPending) {
    return <LoadingState label="Loading orders…" />
  }
  if (ordersQuery.isError) {
    return <ErrorState error={ordersQuery.error} onRetry={ordersQuery.refetch} title="Orders could not be loaded" />
  }
  const data = ordersQuery.data
  if (data.content.length === 0) {
    return (
      <MessagePanel icon={ReceiptText} title="No orders yet">
        Sales to {customer.name} will be listed here.
      </MessagePanel>
    )
  }
  return (
    <div className="space-y-4">
      <OrderTable orders={data.content} compact backTo={`/customers/${customer.id}`} />
      <Pagination
        page={data.page}
        size={data.size}
        totalPages={data.totalPages}
        totalElements={data.totalElements}
        itemLabel="orders"
        onPageChange={setPage}
      />
    </div>
  )
}

/** /customers/:id: contact details, order count, total spent and order history (spec FR-CUST-2). */
export default function CustomerDetailPage() {
  const { id } = useParams()
  const { isAdmin } = useAuth()
  const customerQuery = useCustomer(id)
  const [editing, setEditing] = useState(false)
  const [statusCustomer, setStatusCustomer] = useState(null)

  const backButton = (
    <Button variant="outline" asChild>
      <Link to="/customers">
        <ArrowLeft />
        Back to customers
      </Link>
    </Button>
  )

  if (customerQuery.isPending) {
    return <LoadingState label="Loading customer…" />
  }
  if (customerQuery.isError) {
    return (
      <ErrorState error={customerQuery.error} onRetry={customerQuery.refetch} title="Customer could not be loaded" />
    )
  }

  const customer = customerQuery.data
  return (
    <>
      <PageHeader
        title={customer.name}
        description={`Customer since ${formatDate(customer.createdAt)}`}
        actions={
          <>
            {backButton}
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil />
              Edit
            </Button>
            {isAdmin && (
              <Button
                variant={customer.active ? 'destructive' : 'outline'}
                onClick={() => setStatusCustomer(customer)}
              >
                {customer.active ? <PowerOff /> : <Power />}
                {customer.active ? 'Deactivate' : 'Activate'}
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <CardTitle>Contact details</CardTitle>
            {isAdmin && <StatusBadge active={customer.active} />}
          </CardHeader>
          <CardContent className="space-y-4">
            <ContactRow icon={Phone} label="Phone">
              <a href={`tel:${customer.phone}`} className="tabular-nums hover:underline">
                {formatPhone(customer.phone)}
              </a>
            </ContactRow>
            <ContactRow icon={Mail} label="Email">
              {customer.email && (
                <a href={`mailto:${customer.email}`} className="hover:underline">
                  {customer.email}
                </a>
              )}
            </ContactRow>
            <ContactRow icon={MapPin} label="Address">
              {customer.address}
            </ContactRow>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat label="Orders">{customer.orderCount}</Stat>
            <Stat label="Total spent">
              <MoneyText value={customer.totalSpent} />
            </Stat>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Order history</CardTitle>
              <CardDescription>Completed and voided orders, newest first.</CardDescription>
            </CardHeader>
            <CardContent>
              <CustomerOrders customer={customer} />
            </CardContent>
          </Card>
        </div>
      </div>

      <CustomerFormDialog customer={customer} open={editing} onOpenChange={setEditing} />
      {isAdmin && <CustomerStatusDialog customer={statusCustomer} onClose={() => setStatusCustomer(null)} />}
    </>
  )
}
