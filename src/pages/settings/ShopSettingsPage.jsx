import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, RotateCcw, Save } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { PageHeader } from '@/components/common/PageHeader'
import { TextareaField } from '@/components/forms/TextareaField'
import { TextField } from '@/components/forms/TextField'
import { Receipt } from '@/components/receipt/Receipt'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { useShopSettings, useUpdateShopSettings } from '@/hooks/queries/useShopSettings'
import { settingsToForm, shopSettingsSchema, toShopSettingsRequest } from '@/schemas/shopSettingsSchema'
import { applyServerErrors } from '@/utils/applyServerErrors'

/** A made-up sale, only for the preview. */
const SAMPLE_ORDER = {
  orderNumber: 'INV-20261215-0001',
  orderDate: '2026-12-15T10:30:00',
  cashierName: 'Demo Cashier',
  customer: null,
  status: 'COMPLETED',
  lines: [
    { id: 1, itemName: 'Anchor Milk Powder 400g', quantity: 1, unitPrice: 1150, lineTotal: 1150 },
    { id: 2, itemName: 'Sunlight Soap', quantity: 2, unitPrice: 120, lineTotal: 240 },
  ],
  itemCount: 3,
  subtotal: 1390,
  discountType: 'NONE',
  discountAmount: 0,
  total: 1390,
  paymentMethod: 'CASH',
  amountTendered: 1500,
  changeAmount: 110,
}

/** /settings (admin): shop details printed on every bill (spec §4.10), with a live bill preview. */
export default function ShopSettingsPage() {
  const settingsQuery = useShopSettings()

  if (settingsQuery.isPending) {
    return <LoadingState label="Loading settings…" />
  }
  if (settingsQuery.isError) {
    return <ErrorState error={settingsQuery.error} onRetry={settingsQuery.refetch} title="Settings could not be loaded" />
  }
  return <SettingsForm settings={settingsQuery.data} />
}

function SettingsForm({ settings }) {
  const updateSettings = useUpdateShopSettings()
  const form = useForm({
    resolver: zodResolver(shopSettingsSchema),
    defaultValues: settingsToForm(settings),
    mode: 'onSubmit', // see LoginPage: on-blur validation can swallow the submit click
  })
  const values = useWatch({ control: form.control })
  const preview = toShopSettingsRequest({
    shopName: values.shopName?.trim() || 'Shop name',
    address: values.address?.trim(),
    phone: values.phone?.trim(),
    receiptFooter: values.receiptFooter?.trim(),
  })

  const onSubmit = (formValues) => {
    updateSettings.mutate(toShopSettingsRequest(formValues), {
      onSuccess: (saved) => {
        form.reset(settingsToForm(saved))
        toast.success('Shop settings saved. New and reprinted bills use them.')
      },
      onError: (error) => {
        if (!applyServerErrors(form, error)) toast.error(error.message)
      },
    })
  }

  return (
    <>
      <PageHeader title="Shop Settings" description="The shop details printed at the top and bottom of every bill" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
        <Card>
          <CardHeader>
            <CardTitle>Shop details</CardTitle>
            <CardDescription>Leave a field empty to leave it off the bill. Only the shop name is required.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <FieldGroup>
                <TextField control={form.control} name="shopName" label="Shop name" id="shop-name" autoComplete="off" />
                <TextareaField control={form.control} name="address" label="Address" id="shop-address" rows={2} />
                <TextField
                  control={form.control}
                  name="phone"
                  label="Phone"
                  id="shop-phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="011 234 5678"
                  autoComplete="off"
                />
                <TextareaField
                  control={form.control}
                  name="receiptFooter"
                  label="Bill footer"
                  id="shop-footer"
                  rows={2}
                  placeholder="e.g. Thank you! Come again."
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => form.reset()}
                    disabled={!form.formState.isDirty || updateSettings.isPending}
                  >
                    <RotateCcw />
                    Undo changes
                  </Button>
                  <Button type="submit" disabled={!form.formState.isDirty || updateSettings.isPending}>
                    {updateSettings.isPending ? <Loader2 className="animate-spin" /> : <Save />}
                    Save settings
                  </Button>
                </div>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:w-[22rem]">
          <CardHeader>
            <CardTitle>Bill preview</CardTitle>
            <CardDescription>A sample sale with your shop details.</CardDescription>
          </CardHeader>
          <CardContent>
            <Receipt order={SAMPLE_ORDER} shop={preview} className="rounded-md border shadow-sm" />
          </CardContent>
        </Card>
      </div>
    </>
  )
}
