// Mirrors backend enums.

export const DISCOUNT_TYPES = Object.freeze({ NONE: 'NONE', PERCENTAGE: 'PERCENTAGE', FIXED: 'FIXED' })

export const PAYMENT_METHODS = Object.freeze({ CASH: 'CASH', CARD: 'CARD' })

export const PAYMENT_METHOD_LABELS = Object.freeze({ CASH: 'Cash', CARD: 'Card' })

export const ORDER_STATUS = Object.freeze({ COMPLETED: 'COMPLETED', VOIDED: 'VOIDED' })

export const STOCK_MOVEMENT_TYPES = Object.freeze({
  SALE: 'SALE',
  VOID_RETURN: 'VOID_RETURN',
  RESTOCK: 'RESTOCK',
  DAMAGE: 'DAMAGE',
  CORRECTION: 'CORRECTION',
})

export const STOCK_MOVEMENT_LABELS = Object.freeze({
  SALE: 'Sale',
  VOID_RETURN: 'Void return',
  RESTOCK: 'Restock',
  DAMAGE: 'Damage',
  CORRECTION: 'Correction',
})

/** Types an admin can pick for a manual adjustment, with the direction each one allows. */
export const STOCK_ADJUSTMENT_OPTIONS = [
  { value: 'RESTOCK', label: 'Restock (add)', direction: 'add' },
  { value: 'DAMAGE', label: 'Damage / write-off (remove)', direction: 'remove' },
  { value: 'CORRECTION', label: 'Correction (add or remove)', direction: 'either' },
]
