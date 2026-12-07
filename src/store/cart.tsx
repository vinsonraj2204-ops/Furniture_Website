import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Product } from '../data/products'

export interface CartLine {
  productId: string
  qty: number
  colour: string // colour name
}

interface CartContextValue {
  lines: CartLine[]
  count: number
  subtotal: number
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (product: Product, qty?: number, colour?: string) => void
  setQty: (productId: string, colour: string, qty: number) => void
  removeLine: (productId: string, colour: string) => void
  clearCart: () => void
  lastRemoved: CartLine | null
  undoRemove: () => void
  bumpKey: number // increments on each add, drives badge bounce
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = 'nook-cart-v1'

function load(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartLine[]) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(load)
  const [isOpen, setIsOpen] = useState(false)
  const [lastRemoved, setLastRemoved] = useState<CartLine | null>(null)
  const [bumpKey, setBumpKey] = useState(0)
  const undoTimer = useRef<number | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      /* storage unavailable */
    }
  }, [lines])

  const addItem = useCallback((product: Product, qty = 1, colour?: string) => {
    const c = colour ?? product.colours[0]?.name ?? ''
    setLines((prev) => {
      const i = prev.findIndex((l) => l.productId === product.id && l.colour === c)
      if (i >= 0) {
        const next = [...prev]
        next[i] = { ...next[i], qty: next[i].qty + qty }
        return next
      }
      return [...prev, { productId: product.id, qty, colour: c }]
    })
    setBumpKey((k) => k + 1)
    setLastRemoved(null)
  }, [])

  const setQty = useCallback((productId: string, colour: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => !(l.productId === productId && l.colour === colour))
        : prev.map((l) => (l.productId === productId && l.colour === colour ? { ...l, qty } : l)),
    )
  }, [])

  const removeLine = useCallback((productId: string, colour: string) => {
    setLines((prev) => {
      const found = prev.find((l) => l.productId === productId && l.colour === colour)
      if (found) {
        setLastRemoved(found)
        if (undoTimer.current) window.clearTimeout(undoTimer.current)
        undoTimer.current = window.setTimeout(() => setLastRemoved(null), 5000)
      }
      return prev.filter((l) => !(l.productId === productId && l.colour === colour))
    })
  }, [])

  const undoRemove = useCallback(() => {
    setLastRemoved((removed) => {
      if (removed) setLines((prev) => [...prev, removed])
      return null
    })
    if (undoTimer.current) window.clearTimeout(undoTimer.current)
  }, [])

  const clearCart = useCallback(() => setLines([]), [])

  const { count, subtotal } = useMemo(() => {
    // resolved lazily in components that need prices; count only here
    return {
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal: 0,
    }
  }, [lines])

  const value: CartContextValue = {
    lines,
    count,
    subtotal,
    isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addItem,
    setQty,
    removeLine,
    clearCart,
    lastRemoved,
    undoRemove,
    bumpKey,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}

export function lineSubtotal(lines: CartLine[], productsById: Map<string, Product>) {
  return lines.reduce((s, l) => {
    const p = productsById.get(l.productId)
    return s + (p ? p.price * l.qty : 0)
  }, 0)
}
