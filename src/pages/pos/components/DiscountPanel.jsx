import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { DISCOUNT_TYPES } from '@/constants/enums'
import { cn } from '@/lib/utils'
import { OptionButtons } from '@/pages/pos/components/OptionButtons'

const TYPE_OPTIONS = [
  { value: DISCOUNT_TYPES.NONE, label: 'None' },
  { value: DISCOUNT_TYPES.PERCENTAGE, label: '%' },
  { value: DISCOUNT_TYPES.FIXED, label: 'Rs.' },
]

/** One order-level discount: a percentage or a fixed Rs. amount, with an optional reason (spec §4.5.2). */
export function DiscountPanel({ discount, onChange, error }) {
  const active = discount.type !== DISCOUNT_TYPES.NONE
  return (
    <section aria-label="Discount" className="space-y-2">
      <h2 className="text-sm font-medium">Discount</h2>
      <OptionButtons
        label="Discount type"
        options={TYPE_OPTIONS}
        value={discount.type}
        onChange={(type) => onChange({ type, value: type === DISCOUNT_TYPES.NONE ? '' : discount.value })}
      />
      {active && (
        <div className="grid grid-cols-[7rem_1fr] gap-2">
          <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor="discount-value" className="sr-only">
              {discount.type === DISCOUNT_TYPES.PERCENTAGE ? 'Discount percentage' : 'Discount amount (Rs.)'}
            </FieldLabel>
            <div className="relative">
              <Input
                id="discount-value"
                inputMode="decimal"
                value={discount.value}
                onChange={(event) => onChange({ value: event.target.value })}
                placeholder="0"
                className={discount.type === DISCOUNT_TYPES.FIXED ? 'pl-9' : 'pr-7'}
                aria-invalid={Boolean(error)}
              />
              <span
                className={cn(
                  'pointer-events-none absolute top-1/2 -translate-y-1/2 text-sm text-muted-foreground',
                  discount.type === DISCOUNT_TYPES.FIXED ? 'left-2.5' : 'right-2.5',
                )}
              >
                {discount.type === DISCOUNT_TYPES.FIXED ? 'Rs.' : '%'}
              </span>
            </div>
          </Field>
          <Input
            value={discount.note}
            onChange={(event) => onChange({ note: event.target.value })}
            placeholder="Reason (optional)"
            aria-label="Discount reason"
            maxLength={255}
          />
          {error && <FieldError className="col-span-2" errors={[{ message: error }]} />}
        </div>
      )}
    </section>
  )
}
