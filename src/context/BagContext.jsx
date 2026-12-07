/**
 * Sacola: estado local (localStorage) + espelho opcional no Supabase (tabela `carts`).
 * Alimentada pela PDP (cor + tamanho) e pelo grid da Home (ação rápida).
 * O checkout acontece em /checkout (pages/CheckoutPage.jsx → services/checkout.js → 🔌 InfinitePay).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { syncCart } from '../services/supabase'

const STORAGE_KEY = 'avalon.bag'
const BagContext = createContext(null)

const keyOf = (productId, color, size) => `${productId}::${color || ''}::${size}`

function reducer(items, action) {
  switch (action.type) {
    case 'add': {
      const { product, size, color, quantity } = action
      const key = keyOf(product._id, color, size)
      const found = items.find((i) => i.key === key)
      if (found) return items.map((i) => (i.key === key ? { ...i, quantity: i.quantity + quantity } : i))
      return [
        ...items,
        {
          key,
          productId: product._id,
          slug: product.slug,
          name: product.name,
          price: product.price, // apenas exibição; o servidor revalida no checkout
          image: product.image,
          color,
          size,
          quantity,
        },
      ]
    }
    case 'setQty':
      return items
        .map((i) => (i.key === action.key ? { ...i, quantity: action.quantity } : i))
        .filter((i) => i.quantity > 0)
    case 'remove':
      return items.filter((i) => i.key !== action.key)
    case 'clear':
      return []
    default:
      return items
  }
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved?.cartId) return saved
  } catch {
    /* ignore */
  }
  return { cartId: crypto.randomUUID(), items: [] }
}

export function BagProvider({ children }) {
  const [initial] = useState(loadState)
  const [items, dispatch] = useReducer(reducer, initial.items)
  const [isOpen, setOpen] = useState(false)
  const cartId = initial.cartId

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ cartId, items }))
    const t = setTimeout(() => syncCart(cartId, items), 600) // 🔌 debounce do espelho no Supabase
    return () => clearTimeout(t)
  }, [cartId, items])

  /** color = nome da cor/variante; sem ela usamos a primeira cor do produto (ação rápida da Home). */
  const add = useCallback(
    (product, size, color = product.colors?.[0]?.name, quantity = 1) =>
      dispatch({ type: 'add', product, size, color, quantity }),
    [],
  )
  const setQty = useCallback((key, quantity) => dispatch({ type: 'setQty', key, quantity }), [])
  const remove = useCallback((key) => dispatch({ type: 'remove', key }), [])
  const clear = useCallback(() => dispatch({ type: 'clear' }), [])

  const value = useMemo(() => {
    const count = items.reduce((n, i) => n + i.quantity, 0)
    const subtotal = items.reduce((n, i) => n + i.quantity * i.price, 0)
    return { cartId, items, count, subtotal, add, setQty, remove, clear, isOpen, open: () => setOpen(true), close: () => setOpen(false) }
  }, [cartId, items, add, setQty, remove, clear, isOpen])

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

export function useBag() {
  const ctx = useContext(BagContext)
  if (!ctx) throw new Error('useBag precisa estar dentro de <BagProvider>')
  return ctx
}
