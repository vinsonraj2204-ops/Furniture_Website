import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, MapPin, CreditCard } from 'lucide-react'
import { PRODUCTS } from '../../data/products'
import { formatPrice } from '../../lib/utils'
import SmartImage from '../../components/SmartImage'
import Button from '../../components/Button'

const productsById = new Map(PRODUCTS.map((p) => [p.id, p]))

interface PlacedOrder {
  id: string
  lines: { productId: string; qty: number; colour: string }[]
  total: number
  speed: string
  payment: string
  placedAt: number
  name: string
  email: string
}

function loadOrders(): PlacedOrder[] {
  try {
    const raw = localStorage.getItem('nook-orders')
    return raw ? (JSON.parse(raw) as PlacedOrder[]) : []
  } catch {
    return []
  }
}

export default function MyOrders() {
  const orders = useMemo(loadOrders, [])
  const sorted = [...orders].sort((a, b) => b.placedAt - a.placedAt)

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-32 md:px-8 md:pt-36">
      <h1 className="text-5xl font-black tracking-tight md:text-6xl">My orders</h1>
      <p className="mt-2 text-ink/60">Everything you've ordered, all in one place.</p>

      {sorted.length === 0 ? (
        <div className="mt-14 flex flex-col items-center rounded-card border border-dashed border-ink/20 py-24 text-center">
          <Package size={40} className="text-ink/30" />
          <p className="mt-4 text-2xl font-bold">No orders yet</p>
          <p className="mt-1 text-ink/60">When you place an order it'll show up right here.</p>
          <Link to="/shop" className="mt-6"><Button>Start shopping</Button></Link>
        </div>
      ) : (
        <ul className="mt-10 space-y-5">
          {sorted.map((o, i) => (
            <motion.li key={o.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-card border border-ink/8 bg-white/60 p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/8 pb-4">
                <div>
                  <p className="font-extrabold">Order {o.id}</p>
                  <p className="text-xs text-ink/50">{new Date(o.placedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-ink">Confirmed</span>
                  <span className="rounded-full bg-ink/6 px-3 py-1 text-xs font-semibold text-ink/70 capitalize">{o.speed} · {o.payment === 'cod' ? 'Pay on delivery' : 'Bank transfer'}</span>
                </div>
              </div>
              <ul className="mt-4 space-y-3">
                {o.lines.map((l) => {
                  const p = productsById.get(l.productId)
                  if (!p) return null
                  return (
                    <li key={`${l.productId}-${l.colour}`} className="flex items-center gap-4">
                      <SmartImage src={p.images[0]} alt={p.name} width={96} height={96} className="size-14 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{p.name}</p>
                        <p className="text-xs text-ink/55">{l.colour} · Qty {l.qty}</p>
                      </div>
                      <p className="text-sm font-bold">{formatPrice(p.price * l.qty)}</p>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-4">
                <p className="flex items-center gap-1.5 text-xs text-ink/50"><MapPin size={13} /> {o.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-ink/50"><CreditCard size={13} /> Total <strong className="text-ink">{formatPrice(o.total)}</strong></p>
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  )
}
