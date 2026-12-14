import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { DISCOUNT_TYPES, PAYMENT_METHODS } from '@/constants/enums'
import { useCheckout } from '@/hooks/queries/useOrders'
import { useCart } from '@/hooks/useCart'
import { CartTable } from '@/pages/pos/components/CartTable'
import { CheckoutSummary } from '@/pages/pos/components/CheckoutSummary'
import { CustomerPicker } from '@/pages/pos/components/CustomerPicker'
import { DiscountPanel } from '@/pages/pos/components/DiscountPanel'
import { ItemSearch } from '@/pages/pos/components/ItemSearch'
import { PaymentPanel } from '@/pages/pos/components/PaymentPanel'
import { checkoutErrors, makeCheckoutSchema, toCheckoutRequest } from '@/schemas/checkoutSchema'
import { calculateTotals } from '@/utils/calculateTotals'

const emptyPayment = { method: PAYMENT_METHODS.CASH, tendered: '', cardReference: '' }

function discountLabel(discount) {
  return discount.type === DISCOUNT_TYPES.PERCENTAGE ? `Discount (${Number(discount.value)}%)` : 'Discount'
}

/**
 * /pos: the checkout screen (spec §4.5). Works from the keyboard: the search box has focus,
 * Enter adds an item, F9 checks out and F4 clears the cart.
 */
export default function PosPage() {
  const cart = useCart()
  const navigate = useNavigate()
  const checkout = useCheckout()
  const searchRef = useRef(null)
  const [payment, setPayment] = useState(emptyPayment)
  const [attempted, setAttempted] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const totals = useMemo(() => calculateTotals(cart.lines, cart.discount), [cart.lines, cart.discount])
  const errors = useMemo(() => {
    const schema = makeCheckoutSchema({ subtotal: totals.subtotal, total: totals.total })
    return checkoutErrors(schema, {
      discountType: cart.discount.type,
      discountValue: cart.discount.value,
      discountNote: cart.discount.note,
      paymentMethod: payment.method,
      amountTendered: payment.tendered,
      cardReference: payment.cardReference,
    })
  }, [totals, cart.discount, payment])

  // Discount errors show while typing (FR: a too-large fixed discount blocks checkout with a
  // message); payment errors only once something is typed or checkout was attempted.
  const discountError = cart.discount.value !== '' || attempted ? errors.discountValue : undefined
  const tenderedError = payment.tendered !== '' || attempted ? errors.amountTendered : undefined

  const focusSearch = () => setTimeout(() => searchRef.current?.focus(), 0)

  const addItem = (item) => {
    if (item.stockQuantity <= 0) {
      toast.error(`${item.name} is out of stock`)
      return false
    }
    const line = cart.lines.find((l) => l.itemId === item.id)
    if (line && line.qty >= item.stockQuantity) {
      toast.warning(`Only ${item.stockQuantity} ${item.unit} of ${item.name} in stock`)
      return false
    }
    cart.addItem(item)
    return true
  }

  const submit = () => {
    if (cart.lines.length === 0 || checkout.isPending) return
    setAttempted(true)
    if (Object.keys(errors).length > 0) {
      toast.error(Object.values(errors)[0])
      return
    }
    checkout.mutate(toCheckoutRequest({ ...cart, payment }), {
      onSuccess: (order) => {
        cart.clear()
        setPayment(emptyPayment)
        setAttempted(false)
        toast.success(`Sale ${order.orderNumber} completed`)
        navigate(`/orders/${order.id}/receipt`, { state: { fromCheckout: true } })
      },
      onError: (error) => toast.error(error.message),
    })
  }

  const requestClear = () => {
    if (cart.lines.length > 0 || cart.customer || cart.discount.type !== DISCOUNT_TYPES.NONE) {
      setConfirmClear(true)
    }
  }

  // F9 = checkout, F4 = clear (spec §8.3). A ref keeps the handler current without re-binding.
  const shortcuts = useRef({})
  useEffect(() => {
    shortcuts.current = { submit, requestClear }
  })
  useEffect(() => {
    const onKeyDown = (event) => {
      if (document.querySelector('[role=dialog], [role=alertdialog]')) return
      if (event.key === 'F9') {
        event.preventDefault()
        shortcuts.current.submit()
      } else if (event.key === 'F4') {
        event.preventDefault()
        shortcuts.current.requestClear()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="grid gap-4 lg:h-[calc(100svh-3.5rem-3rem)] lg:grid-cols-[minmax(0,1fr)_22rem]">
      <h1 className="sr-only">POS / Checkout</h1>

      <Card className="min-h-0 gap-0 py-0">
        <div className="border-b p-4">
          <ItemSearch ref={searchRef} onAdd={addItem} />
        </div>
        <CardContent className="min-h-0 flex-1 overflow-auto p-0 [&_td:first-child]:pl-4 [&_th:first-child]:pl-4">
          <CartTable
            lines={cart.lines}
            onSetQty={cart.setQty}
            onRemove={(itemId) => {
              cart.removeItem(itemId)
              focusSearch()
            }}
          />
        </CardContent>
      </Card>

      <Card className="min-h-0 gap-0 py-0">
        <div className="min-h-0 flex-1 space-y-4 overflow-auto p-4">
          <CustomerPicker customer={cart.customer} onChange={cart.setCustomer} onDialogClose={focusSearch} />
          <Separator />
          <DiscountPanel discount={cart.discount} onChange={cart.setDiscount} error={discountError} />
          <Separator />
          <PaymentPanel
            payment={payment}
            onChange={(change) => setPayment((current) => ({ ...current, ...change }))}
            total={totals.total}
            error={tenderedError}
          />
        </div>
        <div className="border-t bg-muted/40 p-4">
          <CheckoutSummary
            totals={totals}
            discountLabel={discountLabel(cart.discount)}
            canCheckout={cart.lines.length > 0}
            pending={checkout.isPending}
            onCheckout={submit}
            onClear={requestClear}
          />
        </div>
      </Card>

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={(open) => {
          setConfirmClear(open)
          if (!open) focusSearch()
        }}
        title="Clear the cart?"
        description="All items, the customer and the discount will be removed from this sale."
        confirmLabel="Clear cart"
        destructive
        onConfirm={() => {
          cart.clear()
          setPayment(emptyPayment)
          setAttempted(false)
          setConfirmClear(false)
          focusSearch()
        }}
      />
    </div>
  )
}
