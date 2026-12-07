import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { X, Plus, Minus, ShoppingBag, ArrowRight, Truck, Undo2 } from 'lucide-react'
import { useCart } from '../store/cart'
import { PRODUCTS, CATEGORY_LABEL, getProduct } from '../data/products'
import { FREE_SHIPPING_THRESHOLD, cn, formatPrice } from '../lib/utils'
import SmartImage from './SmartImage'

const productsById = new Map(PRODUCTS.map((p) => [p.id, p]))

export default function CartDrawer() {
  const { lines, isOpen, closeCart, setQty, removeLine, lastRemoved, undoRemove, count } = useCart()

  const subtotal = lines.reduce((s, l) => {
    const p = productsById.get(l.productId)
    return s + (p ? p.price * l.qty : 0)
  }, 0)
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm"
            aria-hidden
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col bg-cream shadow-2xl"
            role="dialog"
            aria-label="Shopping bag"
          >
            <div className="flex items-center justify-between border-b border-ink/8 px-6 py-5">
              <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
                <ShoppingBag size={20} /> Your bag
                <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-cream">{count}</span>
              </h2>
              <button onClick={closeCart} className="grid size-10 place-items-center rounded-full border border-ink/10 transition-colors hover:bg-ink hover:text-cream" aria-label="Close bag" data-cursor>
                <X size={18} />
              </button>
            </div>

            {/* free shipping progress */}
            <div className="border-b border-ink/8 px-6 py-4">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Truck size={16} className="text-coral" />
                {remaining > 0 ? (
                  <>You're <strong>{formatPrice(remaining)}</strong> away from free shipping</>
                ) : (
                  <strong className="text-mint">Free shipping unlocked — nicely done</strong>
                )}
              </p>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-ink/10">
                <motion.div
                  className={cn('h-full rounded-full', remaining > 0 ? 'bg-coral' : 'bg-mint')}
                  animate={{ width: `${pct}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                />
              </div>
            </div>

            <div className="nice-scroll flex-1 overflow-y-auto px-6 py-4" data-lenis-prevent>
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="grid size-20 place-items-center rounded-full bg-ink/5">
                    <ShoppingBag size={32} className="text-ink/30" />
                  </div>
                  <p className="mt-4 text-lg font-bold">Your bag is feeling light</p>
                  <p className="mt-1 text-sm text-ink/60">Add something you'll love for years.</p>
                  <Link to="/shop" onClick={closeCart} className="mt-5 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-coral" data-cursor>
                    Browse the shop
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => {
                      const p = productsById.get(l.productId)
                      if (!p) return null
                      const hex = p.colours.find((c) => c.name === l.colour)?.hex ?? p.colours[0]?.hex
                      return (
                        <motion.li
                          key={`${l.productId}-${l.colour}`}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 40 }}
                          transition={{ duration: 0.25 }}
                          className="flex gap-4 rounded-2xl border border-ink/8 bg-white/70 p-3"
                        >
                          <Link to={`/product/${p.id}`} onClick={closeCart} className="block w-20 shrink-0 overflow-hidden rounded-xl" aria-label={p.name}>
                            <SmartImage src={p.images[0]} alt={p.name} width={160} height={160} className="aspect-square w-full object-cover" style={hex ? { outline: `3px solid ${hex}33`, outlineOffset: '-3px' } : undefined} />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <Link to={`/product/${p.id}`} onClick={closeCart} className="block truncate text-sm font-bold hover:underline">{p.name}</Link>
                                <p className="text-xs text-ink/55">{CATEGORY_LABEL[p.category]} · {l.colour}</p>
                              </div>
                              <button onClick={() => removeLine(l.productId, l.colour)} className="text-ink/40 transition-colors hover:text-coral" aria-label={`Remove ${p.name}`} data-cursor>
                                <X size={15} />
                              </button>
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-2">
                              <div className="flex items-center rounded-full border border-ink/15">
                                <button onClick={() => setQty(l.productId, l.colour, l.qty - 1)} className="grid size-7 place-items-center rounded-full transition-colors hover:bg-ink/5" aria-label="Decrease quantity" data-cursor>
                                  <Minus size={13} />
                                </button>
                                <span className="w-6 text-center text-sm font-bold">{l.qty}</span>
                                <button onClick={() => setQty(l.productId, l.colour, l.qty + 1)} className="grid size-7 place-items-center rounded-full transition-colors hover:bg-ink/5" aria-label="Increase quantity" data-cursor>
                                  <Plus size={13} />
                                </button>
                              </div>
                              <p className="font-extrabold">{formatPrice(p.price * l.qty)}</p>
                            </div>
                          </div>
                        </motion.li>
                      )
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {lines.length > 0 && (
              <div className="border-t border-ink/8 px-6 py-5">
                <div className="mb-1 flex justify-between text-sm text-ink/60">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="mb-4 flex justify-between text-lg font-extrabold">
                  <span>Total</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 font-semibold text-cream transition-colors hover:bg-coral"
                  data-cursor
                >
                  Checkout <ArrowRight size={18} />
                </Link>
                <p className="mt-3 text-center text-xs text-ink/50">Shipping and taxes calculated at checkout.</p>
              </div>
            )}

            {/* undo toast */}
            <AnimatePresence>
              {lastRemoved && (
                <motion.div
                  initial={{ y: 80, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 80, opacity: 0 }}
                  className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream shadow-xl"
                  role="status"
                >
                  Removed {getProduct(lastRemoved.productId)?.name}
                  <button onClick={undoRemove} className="flex items-center gap-1 rounded-full bg-cream/15 px-3 py-1 text-xs font-bold transition-colors hover:bg-cream/25" data-cursor>
                    <Undo2 size={13} /> Undo
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
