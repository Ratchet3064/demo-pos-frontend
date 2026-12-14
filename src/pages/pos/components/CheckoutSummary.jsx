import { Loader2, ShoppingCart, Trash2 } from 'lucide-react'

import { MoneyText } from '@/components/common/MoneyText'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/pages/pos/components/Kbd'

/** Cart totals (a preview: the bill shows the backend's figures) with Checkout and Clear. */
export function CheckoutSummary({ totals, discountLabel, canCheckout, pending, onCheckout, onClear }) {
  return (
    <section aria-label="Totals" className="space-y-3">
      <dl className="space-y-1 text-sm">
        <div className="flex justify-between">
          <dt>
            Subtotal <span className="text-muted-foreground">({totals.itemCount} items)</span>
          </dt>
          <dd>
            <MoneyText value={totals.subtotal} />
          </dd>
        </div>
        {totals.discountAmount > 0 && (
          <div className="flex justify-between text-emerald-700">
            <dt>{discountLabel}</dt>
            <dd>
              <MoneyText value={-totals.discountAmount} className="text-emerald-700" />
            </dd>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t pt-2">
          <dt className="font-semibold">Total</dt>
          <dd className="text-2xl font-bold" data-testid="cart-total">
            <MoneyText value={totals.total} />
          </dd>
        </div>
      </dl>
      <div className="grid grid-cols-[auto_1fr] gap-2">
        <Button variant="outline" onClick={onClear} disabled={pending || totals.itemCount === 0}>
          <Trash2 />
          Clear <Kbd>F4</Kbd>
        </Button>
        <Button size="lg" onClick={onCheckout} disabled={!canCheckout || pending}>
          {pending ? <Loader2 className="animate-spin" /> : <ShoppingCart />}
          Checkout <Kbd inverted>F9</Kbd>
        </Button>
      </div>
    </section>
  )
}
