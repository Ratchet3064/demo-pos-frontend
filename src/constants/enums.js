// Mirrors backend enums.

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
