import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronLeft, CreditCard, Banknote, Truck, Zap, MapPin, Loader2, PartyPopper, Minus, Plus, X } from 'lucide-react'
import { useCart } from '../store/cart'
import { useAuth } from '../store/auth'
import { PRODUCTS } from '../data/products'
import { FREE_SHIPPING_THRESHOLD, cn, formatPrice } from '../lib/utils'
import SmartImage from '../components/SmartImage'
import Button from '../components/Button'

const productsById = new Map(PRODUCTS.map((p) => [p.id, p]))
const STANDARD_SHIP = 12
const EXPRESS_SHIP = 29

interface Form {
  name: string
  email: string
  address: string
  city: string
  zip: string
  country: string
}

const EMPTY: Form = { name: '', email: '', address: '', city: '', zip: '', country: '' }

function validate(f: Form): Partial<Record<keyof Form, string>> {
  const e: Partial<Record<keyof Form, string>> = {}
  if (!f.name.trim()) e.name = 'We need a name for the delivery'
  else if (f.name.trim().length < 2) e.name = 'That name looks a little short'
  if (!f.email.trim()) e.email = 'Email is needed for your receipt'
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) e.email = 'That email looks off'
  if (!f.address.trim()) e.address = 'Street address, please'
  if (!f.city.trim()) e.city = 'City is required'
  if (!f.zip.trim()) e.zip = 'Postal code is required'
  if (!f.country.trim()) e.country = 'Country is required'
  return e
}

export default function Checkout() {
  const { lines, setQty, removeLine, clearCart } = useCart()
  const { user } = useAuth()
  const [form, setForm] = useState<Form>(() => ({ ...EMPTY, name: user?.name ?? '', email: user?.email ?? '' }))
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Form, boolean>>>({})
  const [speed, setSpeed] = useState<'standard' | 'express'>('standard')
  const [payment, setPayment] = useState<'cod' | 'bank'>('cod')
  const [placing, setPlacing] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)
  const navigate = useNavigate()

  const itemSubtotal = useMemo(
    () => lines.reduce((s, l) => s + (productsById.get(l.productId)?.price ?? 0) * l.qty, 0),
    [lines],
  )
  const shipping = lines.length === 0 ? 0 : itemSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : speed === 'express' ? EXPRESS_SHIP : STANDARD_SHIP
  const total = itemSubtotal + shipping

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    if (touched[k]) setErrors((prev) => ({ ...prev, [k]: validate({ ...form, [k]: e.target.value })[k] }))
  }

  const blur = (k: keyof Form) => () => {
    setTouched((t) => ({ ...t, [k]: true }))
    setErrors((prev) => ({ ...prev, [k]: validate(form)[k] }))
  }

  const placeOrder = () => {
    const errs = validate(form)
    setErrors(errs)
    setTouched({ name: true, email: true, address: true, city: true, zip: true, country: true })
    if (Object.keys(errs).length > 0) {
      const first = document.getElementById(`field-${Object.keys(errs)[0]}`)
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      first?.focus()
      return
    }
    setPlacing(true)
    window.setTimeout(() => {
      const id = `NO-${Math.floor(2000 + Math.random() * 7000)}`
      try {
        const placed = JSON.parse(localStorage.getItem('nook-orders') ?? '[]')
        placed.push({ id, ...form, speed, payment, lines, total, placedAt: Date.now() })
        localStorage.setItem('nook-orders', JSON.stringify(placed))
      } catch { /* noop */ }
      setOrderId(id)
      setPlacing(false)
      clearCart()
    }, 1600)
  }

  if (orderId) {
    return <OrderSuccess orderId={orderId} onDone={() => navigate('/')} />
  }

  if (lines.length === 0 && !placing) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 pt-28 text-center">
        <h1 className="text-4xl font-black tracking-tight">Your bag is empty</h1>
        <p className="mt-2 text-ink/60">Add something lovely before checking out.</p>
        <Link to="/shop" className="mt-6"><Button>Browse the shop</Button></Link>
      </div>
    )
  }

  const inputCls = (k: keyof Form) =>
    cn(
      'h-12 w-full rounded-xl border bg-white/80 px-4 text-sm transition-colors focus:outline-none',
      errors[k] ? 'border-coral focus:border-coral' : 'border-ink/15 focus:border-ink/50',
    )

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-28 md:px-8 md:pt-32">
      <Link to="/shop" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/60 hover:text-ink" data-cursor>
        <ChevronLeft size={16} /> Continue shopping
      </Link>
      <h1 className="text-4xl font-black tracking-tight md:text-6xl">Almost yours.</h1>
      <p className="mt-2 text-ink/60">Fill in the details and we'll take it from here.</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        {/* form column */}
        <div className="space-y-8">
          {/* delivery address */}
          <section className="rounded-card border border-ink/8 bg-white/60 p-6 md:p-8">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-extrabold"><MapPin size={19} className="text-coral" /> Delivery address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="field-name" label="Full name" error={errors.name}>
                <input id="field-name" className={inputCls('name')} value={form.name} onChange={set('name')} onBlur={blur('name')} autoComplete="name" placeholder="Ada Lovelace" aria-invalid={!!errors.name} />
              </Field>
              <Field id="field-email" label="Email" error={errors.email}>
                <input id="field-email" type="email" className={inputCls('email')} value={form.email} onChange={set('email')} onBlur={blur('email')} autoComplete="email" placeholder="ada@example.com" aria-invalid={!!errors.email} />
              </Field>
              <Field id="field-address" label="Street address" error={errors.address} className="sm:col-span-2">
                <input id="field-address" className={inputCls('address')} value={form.address} onChange={set('address')} onBlur={blur('address')} autoComplete="street-address" placeholder="12 Calm Street, Apt 4" aria-invalid={!!errors.address} />
              </Field>
              <Field id="field-city" label="City" error={errors.city}>
                <input id="field-city" className={inputCls('city')} value={form.city} onChange={set('city')} onBlur={blur('city')} autoComplete="address-level2" placeholder="Portland" aria-invalid={!!errors.city} />
              </Field>
              <Field id="field-zip" label="Postal code" error={errors.zip}>
                <input id="field-zip" className={inputCls('zip')} value={form.zip} onChange={set('zip')} onBlur={blur('zip')} autoComplete="postal-code" placeholder="97201" aria-invalid={!!errors.zip} />
              </Field>
              <Field id="field-country" label="Country" error={errors.country} className="sm:col-span-2">
                <input id="field-country" className={inputCls('country')} value={form.country} onChange={set('country')} onBlur={blur('country')} autoComplete="country-name" placeholder="United States" aria-invalid={!!errors.country} />
              </Field>
            </div>
          </section>

          {/* delivery speed */}
          <section className="rounded-card border border-ink/8 bg-white/60 p-6 md:p-8">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-extrabold"><Truck size={19} className="text-indigo" /> Delivery speed</h2>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery speed">
              <SpeedCard
                active={speed === 'standard'}
                onClick={() => setSpeed('standard')}
                icon={<Truck size={20} />}
                title="Standard"
                desc="5–7 days · tracked"
                price={itemSubtotal >= FREE_SHIPPING_THRESHOLD ? 'Free' : formatPrice(STANDARD_SHIP)}
                highlight={itemSubtotal >= FREE_SHIPPING_THRESHOLD}
              />
              <SpeedCard
                active={speed === 'express'}
                onClick={() => setSpeed('express')}
                icon={<Zap size={20} />}
                title="Express"
                desc="2–3 days · tracked"
                price={formatPrice(EXPRESS_SHIP)}
              />
            </div>
          </section>

          {/* payment */}
          <section className="rounded-card border border-ink/8 bg-white/60 p-6 md:p-8">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-extrabold"><CreditCard size={19} className="text-mint" /> Payment</h2>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
              <SpeedCard
                active={payment === 'cod'}
                onClick={() => setPayment('cod')}
                icon={<Banknote size={20} />}
                title="Pay on delivery"
                desc="Cash or card to the courier"
              />
              <SpeedCard
                active={payment === 'bank'}
                onClick={() => setPayment('bank')}
                icon={<CreditCard size={19} />}
                title="Bank transfer"
                desc="Details sent after ordering"
              />
            </div>
            <AnimatePresence>
              {payment === 'bank' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="mt-4 rounded-2xl border border-dashed border-ink/20 bg-cream p-4 text-sm text-ink/70">
                    <p className="font-semibold text-ink">NOOK Studio Ltd.</p>
                    <p>IBAN: GB29 NWBK 6016 1331 9268 19</p>
                    <p>Reference: your order number (sent by email)</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>

        {/* sticky summary */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-card border border-ink/8 bg-white/70 p-6">
            <h2 className="mb-5 text-lg font-extrabold">Order summary</h2>
            <ul className="max-h-72 space-y-4 overflow-y-auto pr-1 nice-scroll">
              <AnimatePresence initial={false}>
                {lines.map((l) => {
                  const p = productsById.get(l.productId)
                  if (!p) return null
                  return (
                    <motion.li key={`${l.productId}-${l.colour}`} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 30 }} className="flex gap-3">
                      <div className="relative w-16 shrink-0">
                        <SmartImage src={p.images[0]} alt={p.name} width={128} height={128} className="aspect-square w-full rounded-xl object-cover" />
                        <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ink text-[10px] font-bold text-cream">{l.qty}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{p.name}</p>
                        <p className="text-xs text-ink/55">{l.colour}</p>
                        <div className="mt-1.5 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-ink/15">
                            <button onClick={() => setQty(l.productId, l.colour, l.qty - 1)} className="grid size-6 place-items-center rounded-full hover:bg-ink/5" aria-label="Decrease" data-cursor><Minus size={11} /></button>
                            <span className="w-5 text-center text-xs font-bold">{l.qty}</span>
                            <button onClick={() => setQty(l.productId, l.colour, l.qty + 1)} className="grid size-6 place-items-center rounded-full hover:bg-ink/5" aria-label="Increase" data-cursor><Plus size={11} /></button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold">{formatPrice(p.price * l.qty)}</span>
                            <button onClick={() => removeLine(l.productId, l.colour)} className="text-ink/35 hover:text-coral" aria-label={`Remove ${p.name}`} data-cursor><X size={14} /></button>
                          </div>
                        </div>
                      </div>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>

            <div className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between text-ink/65"><span>Subtotal</span><span>{formatPrice(itemSubtotal)}</span></div>
              <div className="flex justify-between text-ink/65">
                <span>Shipping {speed === 'express' && <em className="not-italic text-ink/40">(express)</em>}</span>
                <span>{shipping === 0 ? <strong className="text-mint">Free</strong> : formatPrice(shipping)}</span>
              </div>
              {itemSubtotal < FREE_SHIPPING_THRESHOLD && (
                <p className="rounded-xl bg-sunny/25 px-3 py-2 text-xs font-medium text-ink/70">
                  Add {formatPrice(FREE_SHIPPING_THRESHOLD - itemSubtotal)} more for free standard shipping.
                </p>
              )}
              <div className="flex justify-between pt-2 text-lg font-extrabold"><span>Total</span><span>{formatPrice(total)}</span></div>
            </div>

            <Button onClick={placeOrder} disabled={placing} className="mt-5 w-full py-4 text-base">
              {placing ? (
                <><Loader2 size={18} className="animate-spin" /> Placing your order…</>
              ) : (
                <>Place order · {formatPrice(total)}</>
              )}
            </Button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-ink/50">
              <Check size={13} className="text-mint" /> Demo checkout — no payment is processed.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

function Field({ id, label, error, children, className }: { id: string; label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-1 text-xs font-semibold text-coral" role="alert">
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

function SpeedCard({ active, onClick, icon, title, desc, price, highlight }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; desc: string; price?: string; highlight?: boolean }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        'flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all',
        active ? 'border-ink bg-white shadow-md' : 'border-ink/10 bg-white/50 hover:border-ink/30',
      )}
      data-cursor
    >
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', active ? 'bg-ink text-cream' : 'bg-ink/8 text-ink/60')}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="font-bold">{title}</span>
          {price && <span className={cn('text-sm font-extrabold', highlight ? 'text-mint' : '')}>{price}</span>}
        </span>
        <span className="mt-0.5 block text-xs text-ink/55">{desc}</span>
      </span>
      <span className={cn('mt-1 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors', active ? 'border-ink bg-ink' : 'border-ink/25')}>
        {active && <Check size={12} className="text-cream" />}
      </span>
    </button>
  )
}

/* ---------- success + confetti ---------- */

const CONFETTI_COLOURS = ['#ff5a3c', '#4a3aff', '#ffc93c', '#3ddba7', '#ff9ec4']

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 2.2 + Math.random() * 1.8,
        size: 6 + Math.random() * 8,
        colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
        rotate: Math.random() * 720 - 360,
        round: Math.random() > 0.5,
      })),
    [],
  )
  return (
    <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-0"
          style={{ left: `${p.x}%`, width: p.size, height: p.size * (p.round ? 1 : 0.5), background: p.colour, borderRadius: p.round ? '50%' : 2 }}
          initial={{ y: -40, opacity: 1, rotate: 0 }}
          animate={{ y: '110vh', opacity: [1, 1, 0.8, 0], rotate: p.rotate }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  )
}

function OrderSuccess({ orderId }: { orderId: string; onDone: () => void }) {
  const { count } = useCart()
  return (
    <div className="relative flex min-h-[85vh] flex-col items-center justify-center px-5 pt-24 text-center">
      <Confetti />
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 }}
        className="grid size-24 place-items-center rounded-full bg-mint text-ink shadow-xl"
      >
        <PartyPopper size={40} />
      </motion.div>
      <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-8 text-5xl font-black tracking-tight md:text-6xl">
        It's on its way.
      </motion.h1>
      <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-4 max-w-md text-lg text-ink/65">
        Order <strong className="text-ink">{orderId}</strong> is confirmed. We've emailed your receipt — a human (probably) will pack it with care.
      </motion.p>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-8 flex flex-wrap justify-center gap-4">
        <Link to="/shop"><Button>Keep browsing</Button></Link>
        <Link to="/admin"><Button variant="outline">Peek at the back room</Button></Link>
      </motion.div>
      {count === 0 && <p className="mt-6 text-sm text-ink/50">Your bag has been emptied — see you on the next slow afternoon.</p>}
    </div>
  )
}
