import { DISCOUNT_TYPES, ORDER_STATUS, PAYMENT_METHOD_LABELS, PAYMENT_METHODS } from '@/constants/enums'
import { cn } from '@/lib/utils'
import { formatDateTime } from '@/utils/formatDate'
import { formatLKR } from '@/utils/formatLKR'

const amount = (value) => formatLKR(value).replace('Rs. ', '')

/** "10.00" → "10", "12.50" → "12.5" */
const percent = (value) => `${Number(value)}%`

/** "1234" → "****1234"; anything shorter is masked the same way. */
const maskCard = (reference) => `****${reference.slice(-4)}`

function Rule({ double }) {
  return <div className={cn('my-1.5 border-t border-black', double ? 'border-double border-t-4' : 'border-dashed')} />
}

function Row({ label, value, bold, className }) {
  return (
    <div className={cn('flex justify-between gap-2', bold && 'font-bold', className)}>
      <span>{label}</span>
      <span className="text-right tabular-nums whitespace-nowrap">{value}</span>
    </div>
  )
}

/**
 * The customer bill (spec §4.7): an 80 mm wide, black-on-white receipt that also prints cleanly
 * on A4. Shows only the totals the backend stored; cost and profit never appear.
 */
export function Receipt({ order, shop, className }) {
  const voided = order.status === ORDER_STATUS.VOIDED
  const hasDiscount = Number(order.discountAmount) > 0
  const isCash = order.paymentMethod === PAYMENT_METHODS.CASH

  return (
    <article
      className={cn('relative mx-auto w-[72mm] bg-white p-3 font-mono text-[11px] leading-snug text-black', className)}
      aria-label={`Bill ${order.orderNumber}`}
    >
      {voided && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center text-6xl font-black tracking-widest text-black/15 -rotate-30"
          aria-hidden
        >
          VOID
        </div>
      )}

      <header className="text-center">
        <p className="text-sm font-bold">{shop?.shopName}</p>
        {shop?.address && <p>{shop.address}</p>}
        {shop?.phone && <p>Tel: {shop.phone}</p>}
      </header>
      <Rule />

      <Row label="Bill No" value={order.orderNumber} />
      <Row label="Date" value={formatDateTime(order.orderDate)} />
      <Row label="Cashier" value={order.cashierName} />
      <Row
        label="Customer"
        value={order.customer ? `${order.customer.name} (${order.customer.phone})` : 'Walk-in Customer'}
      />
      {voided && <Row label="Status" value="VOIDED" bold />}
      <Rule />

      <div className="flex justify-between font-bold">
        <span>Item</span>
        <span>Amount</span>
      </div>
      <ul className="mt-1 space-y-1">
        {order.lines.map((line) => (
          <li key={line.id}>
            <p className="break-words">{line.itemName}</p>
            <Row
              label={`  ${line.quantity} x ${amount(line.unitPrice)}`}
              value={amount(line.lineTotal)}
              className="whitespace-pre"
            />
          </li>
        ))}
      </ul>
      <Rule />

      <Row label="Subtotal" value={formatLKR(order.subtotal)} />
      {hasDiscount && (
        <Row
          label={order.discountType === DISCOUNT_TYPES.PERCENTAGE ? `Discount (${percent(order.discountValue)})` : 'Discount'}
          value={`-${formatLKR(order.discountAmount)}`}
        />
      )}
      <Rule double />
      <Row label="TOTAL" value={formatLKR(order.total)} bold className="text-sm" />
      <Rule double />

      <Row
        label="Payment"
        value={
          !isCash && order.cardReference
            ? `Card (ref ${maskCard(order.cardReference)})`
            : PAYMENT_METHOD_LABELS[order.paymentMethod]
        }
      />
      {isCash && (
        <>
          <Row label="Tendered" value={formatLKR(order.amountTendered)} />
          <Row label="Change" value={formatLKR(order.changeAmount)} />
        </>
      )}
      <Rule />

      <p>Items: {order.itemCount}</p>
      {shop?.receiptFooter && <p className="mt-2 text-center">{shop.receiptFooter}</p>}
    </article>
  )
}
