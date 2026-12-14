import { useState } from 'react'
import { Minus, Plus, ShoppingCart, X } from 'lucide-react'

import { MessagePanel } from '@/components/common/MessagePanel'
import { MoneyText } from '@/components/common/MoneyText'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

/**
 * Quantity box. While typing, the text may be empty or above stock; only whole numbers ≥ 1 are
 * applied (the cart caps them at stock). On blur it shows the cart's quantity again.
 */
function QtyInput({ line, onSetQty }) {
  const [draft, setDraft] = useState(null) // null = not editing

  return (
    <Input
      type="number"
      inputMode="numeric"
      min={1}
      max={line.stock}
      value={draft ?? String(line.qty)}
      onChange={(event) => {
        const text = event.target.value
        setDraft(text)
        const qty = Number(text)
        if (text !== '' && Number.isInteger(qty) && qty >= 1) onSetQty(line.itemId, qty)
      }}
      onFocus={(event) => event.target.select()}
      onBlur={() => setDraft(null)}
      onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
      className="h-8 w-16 text-center tabular-nums"
      aria-label={`Quantity of ${line.name}`}
    />
  )
}

/** Cart lines with quantity controls (spec FR-POS-3: 1 ≤ qty ≤ stock). */
export function CartTable({ lines, onSetQty, onRemove }) {
  if (lines.length === 0) {
    return (
      <MessagePanel icon={ShoppingCart} title="The cart is empty">
        Scan a barcode or search for an item to start a sale.
      </MessagePanel>
    )
  }

  return (
    <Table>
      <TableHeader className="sticky top-0 z-10 bg-card">
        <TableRow>
          <TableHead>Item</TableHead>
          <TableHead className="text-right">Price</TableHead>
          <TableHead className="w-40 text-center">Qty</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead className="w-10">
            <span className="sr-only">Remove</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {lines.map((line) => {
          const atMax = line.qty >= line.stock
          return (
            <TableRow key={line.itemId}>
              <TableCell className="max-w-0 w-full">
                <p className="truncate font-medium">{line.name}</p>
                <p className="font-mono text-xs text-muted-foreground">{line.sku}</p>
              </TableCell>
              <TableCell className="text-right">
                <MoneyText value={line.unitPrice} />
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-center gap-1">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => onSetQty(line.itemId, line.qty - 1)}
                    disabled={line.qty <= 1}
                    aria-label={`Decrease quantity of ${line.name}`}
                  >
                    <Minus />
                  </Button>
                  <QtyInput line={line} onSetQty={onSetQty} />
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => onSetQty(line.itemId, line.qty + 1)}
                    disabled={atMax}
                    aria-label={`Increase quantity of ${line.name}`}
                  >
                    <Plus />
                  </Button>
                </div>
                {atMax && <p className="mt-1 text-center text-xs text-amber-700">Only {line.stock} in stock</p>}
              </TableCell>
              <TableCell className="text-right font-medium">
                <MoneyText value={Math.round(line.unitPrice * 100 * line.qty) / 100} />
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onRemove(line.itemId)}
                  aria-label={`Remove ${line.name}`}
                >
                  <X />
                </Button>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
