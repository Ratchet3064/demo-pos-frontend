import { Controller } from 'react-hook-form'

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

/**
 * A labelled text input bound to React Hook Form, showing its Zod / server error.
 * Extra props (type, placeholder, autoComplete, …) go to the <Input>.
 */
export function TextField({ control, name, label, description, id, ...inputProps }) {
  const inputId = id ?? name
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
          <Input {...inputProps} {...field} id={inputId} aria-invalid={fieldState.invalid} />
          {description && <FieldDescription>{description}</FieldDescription>}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}
