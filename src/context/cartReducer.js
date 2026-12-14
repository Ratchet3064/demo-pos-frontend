import { DISCOUNT_TYPES } from '@/constants/enums'

export const emptyCart = Object.freeze({
  lines: [], // [{ itemId, name, sku, unit, unitPrice, qty, stock }]
  customer: null, // { id, name, phone } or null for a walk-in customer
  discount: { type: DISCOUNT_TYPES.NONE, value: '', note: '' },
})

const clampQty = (qty, stock) => Math.max(1, Math.min(Math.floor(qty) || 1, Math.max(stock, 1)))

/**
 * POS cart (spec §4.5.1). Quantities stay between 1 and the stock known when the item was last
 * added; the backend re-checks stock at checkout.
 */
export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item } = action
      const existing = state.lines.find((line) => line.itemId === item.id)
      if (existing) {
        // FR-POS-2: adding again increases the quantity; refresh price and stock from the latest data
        return {
          ...state,
          lines: state.lines.map((line) =>
            line.itemId === item.id
              ? {
                  ...line,
                  unitPrice: item.sellingPrice,
                  stock: item.stockQuantity,
                  qty: clampQty(line.qty + 1, item.stockQuantity),
                }
              : line,
          ),
        }
      }
      return {
        ...state,
        lines: [
          ...state.lines,
          {
            itemId: item.id,
            name: item.name,
            sku: item.sku,
            unit: item.unit,
            unitPrice: item.sellingPrice,
            qty: 1,
            stock: item.stockQuantity,
          },
        ],
      }
    }
    case 'SET_QTY':
      return {
        ...state,
        lines: state.lines.map((line) =>
          line.itemId === action.itemId ? { ...line, qty: clampQty(action.qty, line.stock) } : line,
        ),
      }
    case 'REMOVE_ITEM':
      return { ...state, lines: state.lines.filter((line) => line.itemId !== action.itemId) }
    case 'SET_CUSTOMER':
      return { ...state, customer: action.customer }
    case 'SET_DISCOUNT':
      return { ...state, discount: { ...state.discount, ...action.discount } }
    case 'CLEAR':
      return emptyCart
    default:
      throw new Error(`Unknown cart action: ${action.type}`)
  }
}
