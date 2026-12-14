import { forwardRef, useState } from 'react'
import { Loader2, ScanBarcode } from 'lucide-react'
import { toast } from 'sonner'

import { MoneyText } from '@/components/common/MoneyText'
import { StockBadge } from '@/components/common/StockBadge'
import { Input } from '@/components/ui/input'
import { itemApi } from '@/api/itemApi'
import { useItems } from '@/hooks/queries/useItems'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/lib/utils'

/**
 * Item search for the POS (spec FR-POS-1). Typing shows matching active items; arrow keys pick
 * one. Enter adds the picked item, or else the item whose SKU/barcode exactly matches the text,
 * so a barcode scanner (which types the code and presses Enter) adds items directly.
 */
export const ItemSearch = forwardRef(function ItemSearch({ onAdd }, inputRef) {
  const [text, setText] = useState('')
  const [highlight, setHighlight] = useState(-1)
  const [lookingUp, setLookingUp] = useState(false)
  const term = useDebounce(text.trim(), 250)

  const resultsQuery = useItems({ search: term, active: true, size: 8, sort: 'name,asc' }, { enabled: term.length > 0 })
  const results = term && text.trim() ? (resultsQuery.data?.content ?? []) : []

  const reset = () => {
    setText('')
    setHighlight(-1)
  }

  const add = (item) => {
    if (onAdd(item)) reset()
  }

  const onKeyDown = async (event) => {
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault()
      setHighlight((h) => (h + 1) % results.length)
    } else if (event.key === 'ArrowUp' && results.length) {
      event.preventDefault()
      setHighlight((h) => (h <= 0 ? results.length - 1 : h - 1))
    } else if (event.key === 'Escape') {
      reset()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const query = text.trim()
      if (!query) return
      if (highlight >= 0 && results[highlight]) {
        add(results[highlight])
        return
      }
      setLookingUp(true)
      try {
        add(await itemApi.getBySku(query))
      } catch (error) {
        if (error.status === 404 && results.length === 1 && term === query) {
          add(results[0])
        } else if (error.status === 404) {
          toast.error(`No active item with SKU or barcode "${query}". Pick it from the list instead.`)
        } else {
          toast.error(error.message)
        }
      } finally {
        setLookingUp(false)
      }
    }
  }

  return (
    <div className="relative">
      <ScanBarcode className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" />
      <Input
        ref={inputRef}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setHighlight(-1)
        }}
        onKeyDown={onKeyDown}
        placeholder="Scan a barcode or search by name / SKU, then press Enter"
        aria-label="Search items or scan barcode"
        className="h-11 pl-10 text-base"
        autoComplete="off"
        autoFocus
        role="combobox"
        aria-expanded={results.length > 0}
        aria-controls="pos-item-results"
      />
      {(lookingUp || resultsQuery.isFetching) && (
        <Loader2 className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
      )}

      {results.length > 0 && (
        <ul
          id="pos-item-results"
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-80 overflow-auto rounded-md border bg-popover p-1 shadow-md"
        >
          {results.map((item, index) => (
            <li key={item.id} role="option" aria-selected={index === highlight}>
              <button
                type="button"
                // keep focus in the search box so typing/scanning can continue
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => add(item)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent',
                  index === highlight && 'bg-accent',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{item.name}</span>
                  <span className="block font-mono text-xs text-muted-foreground">{item.sku}</span>
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {item.stockQuantity} {item.unit}
                </span>
                <StockBadge stockQuantity={item.stockQuantity} lowStock={item.lowStock} />
                <MoneyText value={item.sellingPrice} className="w-24 text-right font-medium" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {term && text.trim() && resultsQuery.isSuccess && results.length === 0 && !resultsQuery.isFetching && (
        <p className="absolute inset-x-0 top-full z-20 mt-1 rounded-md border bg-popover p-3 text-sm text-muted-foreground shadow-md">
          No active items match “{term}”.
        </p>
      )}
    </div>
  )
})
