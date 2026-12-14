import { useContext } from 'react'

import { CartContext } from '@/context/cartContext'

/**
 * @returns {{ lines, customer, discount, addItem, setQty, removeItem, setCustomer, setDiscount, clear }}
 */
export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used inside <CartProvider>')
  }
  return context
}
