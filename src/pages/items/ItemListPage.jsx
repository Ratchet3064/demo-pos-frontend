import { useState } from 'react'
import { PackageSearch, Plus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { MessagePanel } from '@/components/common/MessagePanel'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useItems, useSetItemStatus } from '@/hooks/queries/useItems'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import { ItemFilters } from '@/pages/items/components/ItemFilters'
import { ItemTable } from '@/pages/items/components/ItemTable'
import { StockAdjustDialog } from '@/pages/items/components/StockAdjustDialog'

const PAGE_SIZE = 20
const STATUS_TO_ACTIVE = { active: true, inactive: false, all: undefined }

export default function ItemListPage() {
  const { isAdmin } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  // Filters live in the URL (shareable, survive reload); the search box is debounced locally.
  const page = Math.max(Number(searchParams.get('page') ?? 0), 0)
  const category = searchParams.get('category') ?? ''
  const status = isAdmin ? (searchParams.get('status') ?? 'active') : 'active'
  const lowStock = searchParams.get('lowStock') === 'true'
  const [searchText, setSearchText] = useState(searchParams.get('search') ?? '')
  const search = useDebounce(searchText.trim())

  const updateParams = (changes) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        Object.entries(changes).forEach(([key, value]) =>
          value === null || value === '' || value === undefined ? next.delete(key) : next.set(key, String(value)),
        )
        if (!('page' in changes)) next.delete('page') // any filter change goes back to page 1
        return next
      },
      { replace: true },
    )
  }

  const itemsQuery = useItems({
    search,
    category,
    active: STATUS_TO_ACTIVE[status],
    lowStock: lowStock || undefined,
    page,
    size: PAGE_SIZE,
    sort: 'name,asc',
  })

  const [adjustItem, setAdjustItem] = useState(null)
  const [statusItem, setStatusItem] = useState(null)
  const setItemStatus = useSetItemStatus()

  const confirmStatusChange = () => {
    const activate = !statusItem.active
    setItemStatus.mutate(
      { id: statusItem.id, active: activate },
      {
        onSuccess: () => toast.success(`${statusItem.name} ${activate ? 'activated' : 'deactivated'}`),
        onError: (error) => toast.error(error.message),
        onSettled: () => setStatusItem(null),
      },
    )
  }

  const data = itemsQuery.data
  const hasFilters = Boolean(search || category || lowStock || status !== 'active')

  return (
    <>
      <PageHeader
        title="Items"
        description={isAdmin ? 'Products, prices and stock levels' : 'Product prices and stock levels'}
        actions={
          isAdmin && (
            <Button asChild>
              <Link to="/items/new">
                <Plus />
                New item
              </Link>
            </Button>
          )
        }
      />

      <Card>
        <CardContent className="space-y-4">
          <ItemFilters
            search={searchText}
            onSearchChange={(value) => {
              setSearchText(value)
              if (page > 0) updateParams({ page: null })
            }}
            category={category}
            onCategoryChange={(value) => updateParams({ category: value })}
            status={status}
            onStatusChange={(value) => updateParams({ status: value === 'active' ? null : value })}
            lowStock={lowStock}
            onLowStockChange={(value) => updateParams({ lowStock: value || null })}
            showStatus={isAdmin}
          />

          {itemsQuery.isPending ? (
            <LoadingState label="Loading items…" />
          ) : itemsQuery.isError ? (
            <ErrorState error={itemsQuery.error} onRetry={itemsQuery.refetch} />
          ) : data.content.length === 0 ? (
            <MessagePanel icon={PackageSearch} title={hasFilters ? 'No matching items' : 'No items yet'}>
              {hasFilters ? 'Try a different search or clear the filters.' : 'Items you add will appear here.'}
            </MessagePanel>
          ) : (
            <>
              <ItemTable
                items={data.content}
                isAdmin={isAdmin}
                onAdjustStock={setAdjustItem}
                onToggleStatus={setStatusItem}
              />
              <Pagination
                page={data.page}
                size={data.size}
                totalPages={data.totalPages}
                totalElements={data.totalElements}
                onPageChange={(p) => updateParams({ page: p || null })}
              />
            </>
          )}
        </CardContent>
      </Card>

      <StockAdjustDialog
        item={adjustItem}
        open={adjustItem !== null}
        onOpenChange={(open) => !open && setAdjustItem(null)}
      />

      <ConfirmDialog
        open={statusItem !== null}
        onOpenChange={(open) => !open && setStatusItem(null)}
        title={statusItem?.active ? `Deactivate ${statusItem?.name}?` : `Activate ${statusItem?.name}?`}
        description={
          statusItem?.active
            ? 'It will no longer appear in POS search or to cashiers. Past orders are not affected.'
            : 'It will be available for sale again.'
        }
        confirmLabel={statusItem?.active ? 'Deactivate' : 'Activate'}
        destructive={statusItem?.active}
        pending={setItemStatus.isPending}
        onConfirm={confirmStatusChange}
      />
    </>
  )
}
