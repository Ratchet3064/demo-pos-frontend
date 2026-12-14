import { Controller } from 'react-hook-form'

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

/** Rs. amount input bound to React Hook Form (2 decimals, no negatives). */
export function MoneyField({ control, name, label, description, id, ...inputProps }) {
  const inputId = id ?? name
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground">
              Rs.
            </span>
            <Input
              {...inputProps}
              {...field}
              id={inputId}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              className="pl-10 tabular-nums"
              aria-invalid={fieldState.invalid}
            />
          </div>
          {description && <FieldDescription>{description}</FieldDescription>}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}
