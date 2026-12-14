import { Banknote, CreditCard } from 'lucide-react'

import { MoneyText } from '@/components/common/MoneyText'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PAYMENT_METHODS } from '@/constants/enums'
import { OptionButtons } from '@/pages/pos/components/OptionButtons'
import { calculateChange } from '@/utils/calculateTotals'
import { formatLKR } from '@/utils/formatLKR'

const METHOD_OPTIONS = [
  { value: PAYMENT_METHODS.CASH, label: 'Cash', icon: Banknote },
  { value: PAYMENT_METHODS.CARD, label: 'Card', icon: CreditCard },
]

/** Exact amount plus the next round notes above the total, e.g. 2,394 → 2,394 / 2,400 / 2,500 / 3,000. */
function quickAmounts(total) {
  if (total <= 0) return []
  const amounts = new Set([total])
  for (const step of [100, 500, 1000, 5000]) {
    amounts.add(Math.ceil(total / step) * step)
  }
  return [...amounts].sort((a, b) => a - b).slice(0, 4)
}

/** Cash (tendered + change) or card (optional reference); one method per order (spec §4.5.3). */
export function PaymentPanel({ payment, onChange, total, error }) {
  const isCash = payment.method === PAYMENT_METHODS.CASH
  const change = isCash ? calculateChange(total, payment.tendered) : null

  return (
    <section aria-label="Payment" className="space-y-2">
      <h2 className="text-sm font-medium">Payment</h2>
      <OptionButtons
        label="Payment method"
        options={METHOD_OPTIONS}
        value={payment.method}
        onChange={(method) => onChange({ method })}
      />

      {isCash ? (
        <>
          <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor="amount-tendered" className="sr-only">
              Amount tendered (Rs.)
            </FieldLabel>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground">
                Rs.
              </span>
              <Input
                id="amount-tendered"
                inputMode="decimal"
                value={payment.tendered}
                onChange={(event) => onChange({ tendered: event.target.value })}
                placeholder="Amount tendered"
                className="pl-9 tabular-nums"
                aria-invalid={Boolean(error)}
              />
            </div>
            {error && <FieldError errors={[{ message: error }]} />}
          </Field>
          <div className="grid grid-cols-4 gap-1">
            {quickAmounts(total).map((amount) => (
              <Button
                key={amount}
                type="button"
                variant="secondary"
                size="xs"
                className="tabular-nums"
                onClick={() => onChange({ tendered: amount.toFixed(2) })}
                aria-label={`Tendered ${formatLKR(amount)}`}
              >
                {amount === total ? 'Exact' : amount.toLocaleString('en-LK')}
              </Button>
            ))}
          </div>
          {change !== null && change >= 0 && (
            <p className="flex justify-between text-sm">
              <span>Change</span>
              <MoneyText value={change} className="font-semibold" />
            </p>
          )}
        </>
      ) : (
        <Input
          value={payment.cardReference}
          onChange={(event) => onChange({ cardReference: event.target.value })}
          placeholder="Card reference / last 4 digits (optional)"
          aria-label="Card reference"
          maxLength={50}
        />
      )}
    </section>
  )
}
