import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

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
import { useCreateCustomer, useUpdateCustomer } from '@/hooks/queries/useCustomers'
import { customerSchema, customerToForm, emptyCustomerForm } from '@/schemas/customerSchema'
import { applyServerErrors } from '@/utils/applyServerErrors'

/**
 * Create a customer, or edit one when `customer` is given. Any role may use it (spec §3).
 * `onSaved` receives the saved customer, e.g. to open it or attach it to a sale.
 */
export function CustomerFormDialog({ customer, open, onOpenChange, onSaved }) {
  const isEdit = Boolean(customer)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit customer' : 'New customer'}</DialogTitle>
          <DialogDescription>
            {isEdit ? customer.name : 'Name and phone number are required; the rest is optional.'}
          </DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so every opening starts from fresh values. */}
        {open && <CustomerForm customer={customer} onDone={() => onOpenChange(false)} onSaved={onSaved} />}
      </DialogContent>
    </Dialog>
  )
}

function CustomerForm({ customer, onDone, onSaved }) {
  const isEdit = Boolean(customer)
  const createCustomer = useCreateCustomer()
  const updateCustomer = useUpdateCustomer()
  const mutation = isEdit ? updateCustomer : createCustomer

  const form = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: isEdit ? customerToForm(customer) : emptyCustomerForm,
    mode: 'onSubmit', // see LoginPage: on-blur validation can swallow the submit click
  })

  const onSubmit = (values) => {
    const body = { ...values, email: values.email || null, address: values.address || null }
    const options = {
      onSuccess: (saved) => {
        toast.success(isEdit ? `${saved.name} updated` : `${saved.name} added`)
        onDone()
        onSaved?.(saved)
      },
      onError: (error) => {
        if (error.error === 'DUPLICATE') {
          form.setError('phone', { type: 'server', message: error.message })
        } else if (!applyServerErrors(form, error)) {
          toast.error(error.message)
        }
      },
    }
    if (isEdit) {
      updateCustomer.mutate({ id: customer.id, body }, options)
    } else {
      createCustomer.mutate(body, options)
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            control={form.control}
            name="name"
            label="Name"
            id="customer-name"
            autoComplete="off"
            autoFocus
          />
          <TextField
            control={form.control}
            name="phone"
            label="Phone"
            id="customer-phone"
            type="tel"
            inputMode="tel"
            placeholder="0771234567"
            autoComplete="off"
          />
        </div>
        <TextField
          control={form.control}
          name="email"
          label="Email (optional)"
          id="customer-email"
          type="email"
          autoComplete="off"
        />
        <TextareaField control={form.control} name="address" label="Address (optional)" id="customer-address" rows={2} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onDone} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="animate-spin" />}
            {isEdit ? 'Save changes' : 'Add customer'}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}
