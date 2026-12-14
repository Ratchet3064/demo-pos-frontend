import { cn } from '@/lib/utils'
import { formatLKR } from '@/utils/formatLKR'

/** An amount in Rs., right-aligned digits, red when negative (e.g. a loss). */
export function MoneyText({ value, className }) {
  const negative = Number(value) < 0
  return (
    <span className={cn('tabular-nums whitespace-nowrap', negative && 'text-destructive', className)}>
      {formatLKR(value)}
    </span>
  )
}
