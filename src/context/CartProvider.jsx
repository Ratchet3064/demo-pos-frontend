import { useEffect, useMemo, useReducer } from 'react'

import { CartContext } from '@/context/cartContext'
import { cartReducer, emptyCart } from '@/context/cartReducer'
import { useAuth } from '@/hooks/useAuth'

const storageKey = (userId) => `pos_cart_${userId}`

function loadCart(userId) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey(userId)))
    return saved && Array.isArray(saved.lines) ? { ...emptyCart, ...saved } : emptyCart
  } catch {
    return emptyCart
  }
}

/**
 * The POS cart for the logged-in user. Saved in sessionStorage so an accidental refresh or a
 * visit to another page does not lose the sale (architecture §3.9). Each user has their own cart.
 */
export function CartProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? 'anonymous'
  // key={userId} below gives every user a fresh provider state, loaded from their own storage
  return (
    <UserCart key={userId} userId={userId}>
      {children}
    </UserCart>
  )
}

function UserCart({ userId, children }) {
  const [cart, dispatch] = useReducer(cartReducer, userId, loadCart)

  useEffect(() => {
    sessionStorage.setItem(storageKey(userId), JSON.stringify(cart))
  }, [cart, userId])

  const value = useMemo(
    () => ({
      ...cart,
      addItem: (item) => dispatch({ type: 'ADD_ITEM', item }),
      setQty: (itemId, qty) => dispatch({ type: 'SET_QTY', itemId, qty }),
      removeItem: (itemId) => dispatch({ type: 'REMOVE_ITEM', itemId }),
      setCustomer: (customer) => dispatch({ type: 'SET_CUSTOMER', customer }),
      setDiscount: (discount) => dispatch({ type: 'SET_DISCOUNT', discount }),
      clear: () => dispatch({ type: 'CLEAR' }),
    }),
    [cart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
