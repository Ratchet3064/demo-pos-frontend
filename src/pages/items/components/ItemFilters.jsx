import { PackageX } from 'lucide-react'

import { SearchInput } from '@/components/common/SearchInput'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useItemCategories } from '@/hooks/queries/useItems'

const ALL = 'all'

/** Search, category, status (admin) and low-stock filters for the item list. */
export function ItemFilters({ search, onSearchChange, category, onCategoryChange, status, onStatusChange, lowStock, onLowStockChange, showStatus }) {
  const { data: categories = [] } = useItemCategories()

  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search by name or SKU"
        className="md:w-72"
        aria-label="Search items"
      />

      <Select value={category || ALL} onValueChange={(v) => onCategoryChange(v === ALL ? '' : v)}>
        <SelectTrigger className="md:w-48" aria-label="Category">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All categories</SelectItem>
          {categories.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {showStatus && (
        <Select value={status} onValueChange={onStatusChange}>
          <SelectTrigger className="md:w-36" aria-label="Status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value={ALL}>All statuses</SelectItem>
          </SelectContent>
        </Select>
      )}

      <Button
        type="button"
        variant={lowStock ? 'default' : 'outline'}
        onClick={() => onLowStockChange(!lowStock)}
        aria-pressed={lowStock}
      >
        <PackageX />
        Low stock only
      </Button>
    </div>
  )
}
