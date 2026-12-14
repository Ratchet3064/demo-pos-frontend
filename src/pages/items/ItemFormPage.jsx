import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { useItem } from '@/hooks/queries/useItems'
import { ItemForm } from '@/pages/items/components/ItemForm'
import { StockMovementTable } from '@/pages/items/components/StockMovementTable'
import { StockPanel } from '@/pages/items/components/StockPanel'

const backButton = (
  <Button variant="outline" asChild>
    <Link to="/items">
      <ArrowLeft />
      Back to items
    </Link>
  </Button>
)

/** /items/new and /items/:id/edit (admin only). */
export default function ItemFormPage() {
  const { id } = useParams()
  const itemQuery = useItem(id)

  if (!id) {
    return (
      <>
        <PageHeader title="New item" actions={backButton} />
        <div className="max-w-3xl">
          <ItemForm />
        </div>
      </>
    )
  }

  if (itemQuery.isPending) {
    return <LoadingState label="Loading item…" />
  }
  if (itemQuery.isError) {
    return <ErrorState error={itemQuery.error} onRetry={itemQuery.refetch} title="Item could not be loaded" />
  }

  const item = itemQuery.data
  return (
    <>
      <PageHeader title={item.name} description={`SKU ${item.sku}`} actions={backButton} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {/* key: a fresh form per item; a stock adjustment must not wipe unsaved edits */}
        <ItemForm key={item.id} item={item} />
        <div className="space-y-6">
          <StockPanel item={item} />
        </div>
      </div>
      <div className="mt-6">
        <StockMovementTable itemId={item.id} />
      </div>
    </>
  )
}
