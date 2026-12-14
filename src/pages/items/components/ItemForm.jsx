import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { MoneyField } from '@/components/forms/MoneyField'
import { TextField } from '@/components/forms/TextField'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { useCreateItem, useItemCategories, useUpdateItem } from '@/hooks/queries/useItems'
import { emptyItemForm, itemCreateSchema, itemToForm, itemUpdateSchema } from '@/schemas/itemSchema'
import { applyServerErrors } from '@/utils/applyServerErrors'
import { formatLKR } from '@/utils/formatLKR'

/** Live unit profit / margin from the price inputs (display only; the backend recalculates). */
function PricePreview({ control }) {
  const [costPrice, sellingPrice] = useWatch({ control, name: ['costPrice', 'sellingPrice'] })
  const cost = Number(costPrice)
  const selling = Number(sellingPrice)
  if (costPrice === '' || sellingPrice === '' || !Number.isFinite(cost) || !Number.isFinite(selling) || selling <= 0) {
    return null
  }
  const profit = selling - cost
  const margin = (profit / selling) * 100

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-x-6 gap-y-1 rounded-md bg-muted px-3 py-2 text-sm">
        <span>
          Unit profit: <strong className="tabular-nums">{formatLKR(profit)}</strong>
        </span>
        <span>
          Margin: <strong className="tabular-nums">{margin.toFixed(2)}%</strong>
        </span>
      </div>
      {selling < cost && (
        <Alert className="border-amber-300 bg-amber-50 text-amber-900">
          <AlertTriangle />
          <AlertDescription className="text-amber-900">
            Selling below cost. This is allowed (e.g. clearance), but every sale will make a loss.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

/** Create or edit an item. Opening stock is only entered on create; later changes use stock adjustments. */
export function ItemForm({ item }) {
  const isEdit = Boolean(item)
  const navigate = useNavigate()
  const { data: categories = [] } = useItemCategories()
  const createItem = useCreateItem()
  const updateItem = useUpdateItem()
  const mutation = isEdit ? updateItem : createItem

  const form = useForm({
    resolver: zodResolver(isEdit ? itemUpdateSchema : itemCreateSchema),
    defaultValues: isEdit ? itemToForm(item) : emptyItemForm,
    mode: 'onSubmit', // see LoginPage: on-blur validation can swallow the submit click
  })

  const onSubmit = (values) => {
    const options = {
      onSuccess: (saved) => {
        toast.success(isEdit ? `${saved.name} updated` : `${saved.name} created`)
        navigate('/items')
      },
      onError: (error) => {
        if (error.error === 'DUPLICATE') {
          form.setError('sku', { type: 'server', message: error.message })
        } else if (!applyServerErrors(form, error)) {
          toast.error(error.message)
        }
      },
    }
    if (isEdit) {
      updateItem.mutate({ id: item.id, body: values }, options)
    } else {
      createItem.mutate(values, options)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Item details</CardTitle>
        <CardDescription>Buying (cost) and selling prices are used to calculate profit.</CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <CardContent>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField control={form.control} name="sku" label="SKU / Barcode" autoComplete="off" autoFocus={!isEdit} />
              <TextField control={form.control} name="name" label="Name" autoComplete="off" />
              <TextField
                control={form.control}
                name="category"
                label="Category (optional)"
                list="item-categories"
                autoComplete="off"
              />
              <TextField control={form.control} name="unit" label="Unit" placeholder="pcs, kg, bottle…" />
              <MoneyField control={form.control} name="costPrice" label="Cost (buying) price" />
              <MoneyField control={form.control} name="sellingPrice" label="Selling price" />
              {!isEdit && (
                <TextField
                  control={form.control}
                  name="stockQuantity"
                  label="Opening stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                />
              )}
              <TextField
                control={form.control}
                name="reorderLevel"
                label="Reorder level"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                description="Low-stock alert at or below this quantity."
              />
            </div>
            <datalist id="item-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <PricePreview control={form.control} />
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-6 justify-end gap-2">
          <Button type="button" variant="outline" asChild>
            <Link to="/items">Cancel</Link>
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="animate-spin" />}
            {isEdit ? 'Save changes' : 'Create item'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
