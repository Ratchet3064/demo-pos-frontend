import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** A row of mutually exclusive buttons (discount type, payment method). */
export function OptionButtons({ label, options, value, onChange, className }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('grid auto-cols-fr grid-flow-col gap-1', className)}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            variant={selected ? 'default' : 'outline'}
            size="sm"
            onClick={() => onChange(option.value)}
          >
            {option.icon && <option.icon />}
            {option.label}
          </Button>
        )
      })}
    </div>
  )
}
