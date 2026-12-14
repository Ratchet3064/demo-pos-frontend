import { useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

import { SelectField } from '@/components/forms/SelectField'
import { TextareaField } from '@/components/forms/TextareaField'
import { TextField } from '@/components/forms/TextField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FieldGroup } from '@/components/ui/field'
import { STOCK_ADJUSTMENT_OPTIONS } from '@/constants/enums'
import { useAdjustStock } from '@/hooks/queries/useItems'
import { forcedDirection, makeStockAdjustmentSchema, signedChange } from '@/schemas/stockAdjustmentSchema'
import { applyServerErrors } from '@/utils/applyServerErrors'

const TYPE_OPTIONS = STOCK_ADJUSTMENT_OPTIONS.map(({ value, label }) => ({ value, label }))
const DIRECTION_OPTIONS = [
  { value: 'add', label: 'Add to stock' },
  { value: 'remove', label: 'Remove from stock' },
]

/** Restock / damage / correction for one item (spec FR-ITEM-4). */
export function StockAdjustDialog({ item, open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adjust stock</DialogTitle>
          <DialogDescription>
            {item?.name} · currently {item?.stockQuantity} {item?.unit}
          </DialogDescription>
        </DialogHeader>
        {item && <AdjustStockForm item={item} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function AdjustStockForm({ item, onDone }) {
  const schema = useMemo(() => makeStockAdjustmentSchema(item.stockQuantity), [item.stockQuantity])
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { type: 'RESTOCK', direction: 'add', quantity: '', note: '' },
    mode: 'onSubmit', // see LoginPage: on-blur validation can swallow the submit click
  })
  const adjustStock = useAdjustStock()

  const [type, direction, quantity] = useWatch({ control: form.control, name: ['type', 'direction', 'quantity'] })
  const forced = forcedDirection(type)
  const qty = Number(quantity)
  const preview =
    Number.isInteger(qty) && qty > 0 ? item.stockQuantity + signedChange({ type, direction, quantity: qty }) : null

  const onSubmit = (values) => {
    adjustStock.mutate(
      {
        id: item.id,
        body: { changeQty: signedChange(values), type: values.type, note: values.note || null },
      },
      {
        onSuccess: (updated) => {
          toast.success(`Stock of ${updated.name} is now ${updated.stockQuantity} ${updated.unit}`)
          onDone()
        },
        onError: (error) => {
          if (!applyServerErrors(form, error, { changeQty: 'quantity' })) {
            toast.error(error.message)
          }
        },
      },
    )
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <SelectField control={form.control} name="type" label="Type" options={TYPE_OPTIONS} id="adjust-type" />
        {!forced && (
          <SelectField
            control={form.control}
            name="direction"
            label="Direction"
            options={DIRECTION_OPTIONS}
            id="adjust-direction"
          />
        )}
        <TextField
          control={form.control}
          name="quantity"
          label="Quantity"
          type="number"
          inputMode="numeric"
          min="1"
          step="1"
          id="adjust-quantity"
          autoFocus
          description={preview !== null ? `New stock will be ${preview} ${item.unit}` : undefined}
        />
        <TextareaField
          control={form.control}
          name="note"
          label="Note (optional)"
          placeholder="e.g. Supplier delivery, invoice #123"
          rows={2}
          id="adjust-note"
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onDone} disabled={adjustStock.isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={adjustStock.isPending}>
            {adjustStock.isPending && <Loader2 className="animate-spin" />}
            Save adjustment
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}
