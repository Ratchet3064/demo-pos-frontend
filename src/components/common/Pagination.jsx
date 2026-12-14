import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'

/**
 * Previous / next paging for a backend PageResponse ({ page, size, totalElements, totalPages }).
 * `page` is zero-based, as in the API.
 */
export function Pagination({ page, totalPages, totalElements, size, onPageChange, itemLabel = 'items' }) {
  if (!totalElements) {
    return null
  }
  const first = page * size + 1
  const last = Math.min((page + 1) * size, totalElements)

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
      <span>
        Showing {first}–{last} of {totalElements} {itemLabel}
      </span>
      <div className="flex items-center gap-2">
        <span>
          Page {page + 1} of {Math.max(totalPages, 1)}
        </span>
        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 0}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(page + 1)}
          disabled={page + 1 >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  )
}
