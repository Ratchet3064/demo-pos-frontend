import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { TextareaField } from '@/components/forms/TextareaField'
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
import { useVoidOrder } from '@/hooks/queries/useOrders'
import { voidOrderSchema } from '@/schemas/voidOrderSchema'
import { applyServerErrors } from '@/utils/applyServerErrors'
import { formatLKR } from '@/utils/formatLKR'

/** Admin confirmation for voiding a completed order, with a required reason (spec FR-ORD-3). */
export function VoidOrderDialog({ order, open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Void order {order.orderNumber}?</DialogTitle>
          <DialogDescription>
            The {formatLKR(order.total)} sale is cancelled, its {order.itemCount} item
            {order.itemCount === 1 ? '' : 's'} go back into stock and it is left out of reports. This cannot be
            undone.
          </DialogDescription>
        </DialogHeader>
        {open && <VoidOrderForm order={order} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function VoidOrderForm({ order, onDone }) {
  const form = useForm({
    resolver: zodResolver(voidOrderSchema),
    defaultValues: { reason: '' },
    mode: 'onSubmit', // see LoginPage: on-blur validation can swallow the submit click
  })
  const voidOrder = useVoidOrder()

  const onSubmit = ({ reason }) => {
    voidOrder.mutate(
      { id: order.id, reason },
      {
        onSuccess: (voided) => {
          toast.success(`Order ${voided.orderNumber} voided. Its stock is back on the shelf.`)
          onDone()
        },
        onError: (error) => {
          if (!applyServerErrors(form, error)) {
            toast.error(error.message)
            onDone()
          }
        },
      },
    )
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <TextareaField
          control={form.control}
          name="reason"
          label="Reason"
          placeholder="e.g. Wrong items rung up, customer returned everything"
          rows={3}
          maxLength={255}
          id="void-reason"
          autoFocus
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onDone} disabled={voidOrder.isPending}>
            Keep order
          </Button>
          <Button type="submit" variant="destructive" disabled={voidOrder.isPending}>
            {voidOrder.isPending && <Loader2 className="animate-spin" />}
            Void order
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}
