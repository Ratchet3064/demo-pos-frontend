import { useState } from 'react'
import { Plus, UserSearch } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'

import { CustomerFormDialog } from '@/components/customers/CustomerFormDialog'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { MessagePanel } from '@/components/common/MessagePanel'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { SearchInput } from '@/components/common/SearchInput'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCustomers } from '@/hooks/queries/useCustomers'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import { CustomerStatusDialog } from '@/pages/customers/components/CustomerStatusDialog'
import { CustomerTable } from '@/pages/customers/components/CustomerTable'

const PAGE_SIZE = 20
const STATUS_TO_ACTIVE = { active: true, inactive: false, all: undefined }

export default function CustomerListPage() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // Page and status live in the URL; the search box is debounced locally (same as the item list).
  const page = Math.max(Number(searchParams.get('page') ?? 0), 0)
  const status = isAdmin ? (searchParams.get('status') ?? 'active') : 'active'
  const [searchText, setSearchText] = useState(searchParams.get('search') ?? '')
  const search = useDebounce(searchText.trim())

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

  const customersQuery = useCustomers({
    search,
    active: STATUS_TO_ACTIVE[status],
    page,
    size: PAGE_SIZE,
    sort: 'name,asc',
  })

  // null = closed, {} = new customer, a customer = edit
  const [formCustomer, setFormCustomer] = useState(null)
  const [statusCustomer, setStatusCustomer] = useState(null)

  const data = customersQuery.data
  const hasFilters = Boolean(search || status !== 'active')

  return (
    <>
      <PageHeader
        title="Customers"
        description="Contact details and purchase history"
        actions={
          <Button onClick={() => setFormCustomer({})}>
            <Plus />
            New customer
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <SearchInput
              value={searchText}
              onChange={(value) => {
                setSearchText(value)
                if (page > 0) updateParams({ page: null })
              }}
              placeholder="Search by name or phone"
              className="md:w-72"
              aria-label="Search customers"
            />
            {isAdmin && (
              <Select value={status} onValueChange={(v) => updateParams({ status: v === 'active' ? null : v })}>
                <SelectTrigger className="md:w-36" aria-label="Status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="all">All statuses</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>

          {customersQuery.isPending ? (
            <LoadingState label="Loading customers…" />
          ) : customersQuery.isError ? (
            <ErrorState error={customersQuery.error} onRetry={customersQuery.refetch} />
          ) : data.content.length === 0 ? (
            <MessagePanel icon={UserSearch} title={hasFilters ? 'No matching customers' : 'No customers yet'}>
              {hasFilters ? 'Try a different name or phone number.' : 'Customers you add will appear here.'}
            </MessagePanel>
          ) : (
            <>
              <CustomerTable
                customers={data.content}
                isAdmin={isAdmin}
                onEdit={setFormCustomer}
                onToggleStatus={setStatusCustomer}
              />
              <Pagination
                page={data.page}
                size={data.size}
                totalPages={data.totalPages}
                totalElements={data.totalElements}
                itemLabel="customers"
                onPageChange={(p) => updateParams({ page: p || null })}
              />
            </>
          )}
        </CardContent>
      </Card>

      <CustomerFormDialog
        customer={formCustomer?.id ? formCustomer : undefined}
        open={formCustomer !== null}
        onOpenChange={(open) => !open && setFormCustomer(null)}
        onSaved={(saved) => {
          if (!formCustomer?.id) navigate(`/customers/${saved.id}`)
        }}
      />

      {isAdmin && <CustomerStatusDialog customer={statusCustomer} onClose={() => setStatusCustomer(null)} />}
    </>
  )
}
