import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react'
import { useCart } from '../../store/cart'
import { PRODUCTS, CATEGORY_LABEL } from '../../data/products'
import { FREE_SHIPPING_THRESHOLD, formatPrice } from '../../lib/utils'
import SmartImage from '../../components/SmartImage'
import Button from '../../components/Button'

const productsById = new Map(PRODUCTS.map((p) => [p.id, p]))

export default function CartPage() {
  const { lines, setQty, removeLine } = useCart()

  const subtotal = lines.reduce((s, l) => s + (productsById.get(l.productId)?.price ?? 0) * l.qty, 0)
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)

  return (
    <div className="mx-auto max-w-4xl px-5 pb-24 pt-32 md:px-8 md:pt-36">
      <h1 className="flex items-center gap-3 text-5xl font-black tracking-tight md:text-6xl">
        Your bag <span className="rounded-full bg-ink px-3 py-1 text-lg">{lines.reduce((s, l) => s + l.qty, 0)}</span>
      </h1>

      {lines.length === 0 ? (
        <div className="mt-14 flex flex-col items-center rounded-card border border-dashed border-ink/20 py-24 text-center">
          <ShoppingBag size={40} className="text-ink/30" />
          <p className="mt-4 text-2xl font-bold">Nothing here yet</p>
          <p className="mt-1 text-ink/60">Your future favourite is waiting in the shop.</p>
          <Link to="/shop" className="mt-6"><Button>Browse the shop</Button></Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
          <ul className="space-y-4">
            <AnimatePresence initial={false}>
              {lines.map((l) => {
                const p = productsById.get(l.productId)
                if (!p) return null
                return (
                  <motion.li key={`${l.productId}-${l.colour}`} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} className="flex gap-4 rounded-card border border-ink/8 bg-white/60 p-4">
                    <Link to={`/product/${p.id}`} className="w-24 shrink-0 overflow-hidden rounded-2xl sm:w-32" aria-label={p.name}>
                      <SmartImage src={p.images[0]} alt={p.name} width={256} height={256} className="aspect-square w-full object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link to={`/product/${p.id}`} className="block truncate font-bold hover:underline">{p.name}</Link>
                          <p className="text-xs text-ink/55">{CATEGORY_LABEL[p.category]} · {l.colour}</p>
                        </div>
                        <button onClick={() => removeLine(l.productId, l.colour)} className="text-ink/40 transition-colors hover:text-coral" aria-label={`Remove ${p.name}`}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center rounded-full border border-ink/15">
                          <button onClick={() => setQty(l.productId, l.colour, l.qty - 1)} className="grid size-8 place-items-center rounded-full hover:bg-ink/5" aria-label="Decrease"><Minus size={13} /></button>
                          <span className="w-7 text-center text-sm font-bold">{l.qty}</span>
                          <button onClick={() => setQty(l.productId, l.colour, l.qty + 1)} className="grid size-8 place-items-center rounded-full hover:bg-ink/5" aria-label="Increase"><Plus size={13} /></button>
                        </div>
                        <p className="text-lg font-extrabold">{formatPrice(p.price * l.qty)}</p>
                      </div>
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>

          <aside className="h-fit rounded-card border border-ink/8 bg-white/70 p-6 lg:sticky lg:top-28">
            <h2 className="text-lg font-extrabold">Summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-ink/65"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between text-ink/65"><span>Shipping</span><span>{subtotal >= FREE_SHIPPING_THRESHOLD ? 'Free' : 'Calculated next'}</span></div>
              <div className="flex justify-between pt-2 text-lg font-extrabold"><span>Total</span><span>{formatPrice(subtotal)}</span></div>
            </div>
            {remaining > 0 && (
              <p className="mt-3 rounded-xl bg-sunny/25 px-3 py-2 text-xs font-medium text-ink/70">
                Add {formatPrice(remaining)} more for free shipping.
              </p>
            )}
            <Link to="/checkout" className="mt-5 block"><Button className="w-full py-4">Checkout <ArrowRight size={17} /></Button></Link>
            <Link to="/shop" className="mt-3 block text-center text-sm font-semibold text-ink/55 hover:text-ink">Continue shopping</Link>
          </aside>
        </div>
      )}
    </div>
  )
}
