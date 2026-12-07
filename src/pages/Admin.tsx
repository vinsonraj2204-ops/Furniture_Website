import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, ComposedChart,
} from 'recharts'
import {
  LayoutDashboard, ShoppingBag, Package, Truck, ArrowUpRight, ArrowDownRight, Users,
  Store, Menu, Bell, Search, ChevronRight, RotateCcw, MapPin, Clock,
} from 'lucide-react'
import { ORDERS, dailySeries, orderItemCount, productName, nextStatus, STATUS_META, STATUS_ACTION, type Order, type OrderStatus } from '../data/orders'
import { PRODUCTS, CATEGORIES, CATEGORY_LABEL, type CategoryId } from '../data/products'
import { formatPrice, cn } from '../lib/utils'
import { useAuth } from '../store/auth'
import LogoutButton from '../components/auth/LogoutButton'
import CountUp from '../components/CountUp'
import SmartImage from '../components/SmartImage'

const productsById = new Map(PRODUCTS.map((p) => [p.id, p]))
const PALETTE = ['#ff5a3c', '#4a3aff', '#ffc93c', '#3ddba7', '#ff9ec4']

type View = 'overview' | 'orders' | 'products' | 'customers' | 'shipping' | 'returns'

const NAV: { id: View; icon: typeof LayoutDashboard; label: string }[] = [
  { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
  { id: 'orders', icon: ShoppingBag, label: 'Orders' },
  { id: 'products', icon: Package, label: 'Products' },
  { id: 'customers', icon: Users, label: 'Customers' },
  { id: 'shipping', icon: Truck, label: 'Shipping' },
  { id: 'returns', icon: RotateCcw, label: 'Returns' },
]

/* ---------- bits ---------- */

function Sparkline({ data, colour }: { data: number[]; colour: string }) {
  const pts = data.map((v, i) => ({ i, v }))
  return (
    <ResponsiveContainer width="100%" height={44}>
      <AreaChart data={pts} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <Area type="monotone" dataKey="v" stroke={colour} strokeWidth={2} fill={colour} fillOpacity={0.18} isAnimationActive animationDuration={900} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-ink/8', className)} />
}

const LIVE_NAMES = ['Ava', 'Liam', 'Mia', 'Noah', 'Zara', 'Felix', 'Ivy', 'Kai']
const LIVE_CITIES = ['Portland', 'Berlin', 'Lyon', 'Melbourne', 'Kyoto', 'Austin', 'Toronto', 'Oslo']

function makeLiveOrder(): Order {
  const p = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)]
  const qty = 1 + Math.floor(Math.random() * 2)
  return {
    id: `NO-L${Math.floor(9000 + Math.random() * 900)}`,
    customer: `${LIVE_NAMES[Math.floor(Math.random() * LIVE_NAMES.length)]} ${['K.', 'M.', 'T.', 'R.', 'S.'][Math.floor(Math.random() * 5)]}`,
    email: 'customer@example.com',
    city: LIVE_CITIES[Math.floor(Math.random() * LIVE_CITIES.length)],
    items: [{ productId: p.id, qty, colour: p.colours[Math.floor(Math.random() * p.colours.length)].name, price: p.price }],
    total: p.price * qty + (Math.random() > 0.5 ? 0 : 12),
    status: 'new',
    createdAt: Date.now(),
  }
}

/* ---------- page ---------- */

export default function Admin({ initialView = 'overview' }: { initialView?: View }) {
  const [orders, setOrders] = useState<Order[]>(ORDERS)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<View>(initialView)
  const [range, setRange] = useState<7 | 30 | 90>(30)
  const [tab, setTab] = useState<'all' | OrderStatus>('all')
  const [query, setQuery] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [feed, setFeed] = useState<Order[]>(ORDERS.slice(0, 6))
  const [toasts, setToasts] = useState<{ id: number; text: string; total: number }[]>([])
  const toastId = useRef(0)

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 1000)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => {
      const order = makeLiveOrder()
      setFeed((f) => [order, ...f].slice(0, 7))
      setOrders((o) => [order, ...o])
      const tid = ++toastId.current
      const p = productsById.get(order.items[0].productId)
      setToasts((t) => [...t, { id: tid, text: `${order.customer} ordered ${p?.name ?? 'an item'}`, total: order.total }])
      window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== tid)), 5000)
    }, 11000)
    return () => window.clearInterval(id)
  }, [])

  const series = useMemo(() => dailySeries(orders, range), [orders, range])

  const kpis = useMemo(() => {
    const inRange = orders.filter((o) => Date.now() - o.createdAt < range * 86400000)
    const revenue = inRange.reduce((s, o) => s + o.total, 0)
    const prev = orders.filter((o) => {
      const age = Date.now() - o.createdAt
      return age >= range * 86400000 && age < range * 2 * 86400000
    })
    const prevRev = prev.reduce((s, o) => s + o.total, 0)
    const trend = prevRev === 0 ? 100 : Math.round(((revenue - prevRev) / prevRev) * 100)
    return {
      revenue,
      orders: inRange.length,
      aov: inRange.length ? Math.round(revenue / inRange.length) : 0,
      items: inRange.reduce((s, o) => s + orderItemCount(o), 0),
      trend,
      spark: series.map((d) => d.revenue),
      spark2: series.map((d) => d.orders),
    }
  }, [orders, range, series])

  const donut = useMemo(() => {
    const acc = new Map<CategoryId, number>()
    for (const o of orders) {
      for (const it of o.items) {
        const cat = productsById.get(it.productId)?.category
        if (cat) acc.set(cat, (acc.get(cat) ?? 0) + it.price * it.qty)
      }
    }
    return [...acc.entries()].map(([cat, value]) => ({
      name: CATEGORY_LABEL[cat],
      value,
      colour: PALETTE[CATEGORIES.findIndex((c) => c.id === cat) % PALETTE.length],
    }))
  }, [orders])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter((o) => {
      if (tab !== 'all' && o.status !== tab) return false
      if (!q) return true
      return o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q) || o.email.toLowerCase().includes(q) || o.city.toLowerCase().includes(q)
    })
  }, [orders, tab, query])

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length }
    for (const s of ['new', 'packed', 'shipped', 'delivered'] as OrderStatus[]) c[s] = orders.filter((o) => o.status === s).length
    return c
  }, [orders])

  const advance = (id: string) => {
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, status: nextStatus(o.status) ?? o.status } : o)))
    setFeed((f) => f.map((o) => (o.id === id ? { ...o, status: nextStatus(o.status) ?? o.status } : o)))
  }

  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const titles: Record<View, string> = {
    overview: 'Overview',
    orders: 'Orders',
    products: 'Products',
    customers: 'Customers',
    shipping: 'Shipping',
    returns: 'Returns',
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* mobile top bar */}
      <div className="flex items-center justify-between border-b border-ink/10 bg-cream px-4 py-3 lg:hidden">
        <Link to="/" className="flex items-center gap-2 font-extrabold"><span className="grid size-8 place-items-center rounded-full bg-ink text-cream">n</span>NOOK</Link>
        <button onClick={() => setSidebarOpen(true)} className="grid size-10 place-items-center rounded-full border border-ink/15" aria-label="Open menu"><Menu size={18} /></button>
      </div>

      {/* sidebar */}
      <aside className={cn('fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-ink/10 bg-[#f4efe6] p-5 transition-transform duration-300 lg:translate-x-0', sidebarOpen ? 'translate-x-0' : '-translate-x-full')}>
        <div className="mb-8 flex items-center gap-2 px-1 text-lg font-extrabold">
          <Link to="/" className="flex items-center gap-2"><span className="grid size-9 place-items-center rounded-full bg-ink text-cream">n</span> NOOK</Link>
          <span className="ml-auto rounded-full bg-mint px-2.5 py-0.5 text-[10px] font-bold text-ink">ADMIN</span>
        </div>
        <nav className="flex-1 space-y-1" aria-label="Admin">
          {NAV.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => { setView(id); setSidebarOpen(false) }}
              className={cn('flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors', view === id ? 'bg-ink text-cream' : 'text-ink/65 hover:bg-ink/5')}
            >
              <Icon size={17} /> {label}
              {id === 'orders' && counts.new > 0 && <span className="ml-auto rounded-full bg-coral px-2 py-0.5 text-[10px] font-bold text-white">{counts.new}</span>}
            </button>
          ))}
        </nav>
        <div className="space-y-1 border-t border-ink/10 pt-4">
          <Link to="/home" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink/65 hover:bg-ink/5">
            <Store size={17} /> View storefront
          </Link>
          <LogoutButton
            label="Sign out"
            className="w-full justify-center border-white/15 !text-cream/70 hover:!bg-white/10 hover:!text-cream"
          />
        </div>
      </aside>
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* content */}
      <main className="px-4 pb-16 pt-6 sm:px-6 lg:ml-64 lg:px-10 lg:pt-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight md:text-4xl">{greeting}, Sam</h1>
            <p className="mt-1 text-sm text-ink/55">{titles[view]} — here's the latest.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search orders…"
                className="h-10 w-56 rounded-full border border-ink/15 bg-white/70 pl-9 pr-4 text-sm focus:border-ink/40 focus:outline-none"
                aria-label="Search orders"
              />
            </div>
            <button className="relative grid size-10 place-items-center rounded-full border border-ink/15 bg-white/70" aria-label="Notifications">
              <Bell size={16} />
              {toasts.length > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-coral" />}
            </button>
            <LogoutButton iconOnly />
            <span className="grid size-10 place-items-center rounded-full bg-indigo text-sm font-bold text-white">S</span>
          </div>
        </header>

        {loading ? (
          <DashboardSkeleton />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={view} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
              {view === 'overview' && <Overview kpis={kpis} series={series} donut={donut} range={range} setRange={setRange} feed={feed} />}
              {view === 'orders' && <OrdersView orders={filtered} tab={tab} setTab={setTab} counts={counts} advance={advance} />}
              {view === 'products' && <ProductsView />}
              {view === 'customers' && <CustomersView orders={orders} />}
              {view === 'shipping' && <ShippingView orders={orders} />}
              {view === 'returns' && <ReturnsView orders={orders} />}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* live toasts */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[80] flex w-80 flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} layout initial={{ opacity: 0, x: 60, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 60 }} className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-ink px-4 py-3.5 text-cream shadow-2xl">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-ink"><ShoppingBag size={15} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{t.text}</p>
                <p className="text-xs text-cream/60">just now · {formatPrice(t.total)}</p>
              </div>
              <ArrowUpRight size={16} className="shrink-0 text-mint" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---------- views ---------- */

function Overview({ kpis, series, donut, range, setRange, feed }: { kpis: any; series: any[]; donut: any[]; range: 7 | 30 | 90; setRange: (r: 7 | 30 | 90) => void; feed: Order[] }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Revenue" value={kpis.revenue} prefix="₹" spark={kpis.spark} colour="#ff5a3c" trend={kpis.trend} />
        <KpiCard label="Orders" value={kpis.orders} spark={kpis.spark2} colour="#4a3aff" trend={kpis.trend} />
        <KpiCard label="Avg. order" value={kpis.aov} prefix="₹" spark={kpis.spark} colour="#ffc93c" trend={-kpis.trend} />
        <KpiCard label="Items sold" value={kpis.items} spark={kpis.spark2} colour="#3ddba7" trend={kpis.trend} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="rounded-card border border-ink/8 bg-white/70 p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">Revenue & orders</h2>
              <p className="text-xs text-ink/50">Last {range} days</p>
            </div>
            <div className="flex rounded-full border border-ink/15 bg-cream p-1" role="tablist" aria-label="Date range">
              {([7, 30, 90] as const).map((r) => (
                <button key={r} role="tab" aria-selected={range === r} onClick={() => setRange(r)} className={cn('rounded-full px-4 py-1.5 text-xs font-bold transition-colors', range === r ? 'bg-ink text-cream' : 'text-ink/60 hover:text-ink')}>
                  {r}D
                </button>
              ))}
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: -14 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff5a3c" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#ff5a3c" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 6" stroke="#16130f14" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#16130f88' }} tickLine={false} axisLine={false} interval={range <= 7 ? 0 : Math.floor(range / 10)} />
                <YAxis yAxisId="rev" tick={{ fontSize: 11, fill: '#16130f88' }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(v)}`} />
                <YAxis yAxisId="ord" orientation="right" tick={{ fontSize: 11, fill: '#16130f88' }} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTip />} cursor={{ stroke: '#16130f33' }} />
                <Area yAxisId="rev" type="monotone" dataKey="revenue" stroke="#ff5a3c" strokeWidth={2.5} fill="url(#rev)" name="Revenue" animationDuration={800} />
                <Line yAxisId="ord" type="monotone" dataKey="orders" stroke="#4a3aff" strokeWidth={2} dot={false} name="Orders" animationDuration={800} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-card border border-ink/8 bg-white/70 p-6">
          <h2 className="text-lg font-extrabold">Sales by category</h2>
          <p className="text-xs text-ink/50">All-time revenue share</p>
          <div className="relative mx-auto mt-2 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donut} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={3} strokeWidth={0} animationDuration={900}>
                  {donut.map((d) => <Cell key={d.name} fill={d.colour} />)}
                </Pie>
                <Tooltip content={<DonutTip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black">{formatPrice(donut.reduce((s, d) => s + d.value, 0))}</span>
              <span className="text-xs text-ink/50">total revenue</span>
            </div>
          </div>
          <ul className="mt-3 space-y-2">
            {donut.map((d) => (
              <li key={d.name} className="flex items-center gap-2.5 text-sm">
                <span className="size-3 rounded-full" style={{ background: d.colour }} />
                <span className="font-medium">{d.name}</span>
                <span className="ml-auto text-ink/50">{formatPrice(d.value)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* live orders feed */}
      <section className="mt-6 rounded-card border border-ink/8 bg-white/70 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <span className="relative flex size-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-75" /><span className="relative inline-flex size-2.5 rounded-full bg-mint" /></span>
            Live orders
          </h2>
          <span className="text-xs font-semibold text-ink/45">updates every ~11s</span>
        </div>
        <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {feed.map((o) => (
              <motion.li key={o.id} layout initial={{ opacity: 0, y: -14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="flex items-center gap-3 rounded-2xl border border-ink/8 bg-cream/60 px-4 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo/10 text-indigo"><ShoppingBag size={15} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{o.customer}</p>
                  <p className="truncate text-xs text-ink/55">{o.items.map((i) => `${productName(i.productId)} ×${i.qty}`).join(', ')}</p>
                </div>
                <span className="text-sm font-extrabold">{formatPrice(o.total)}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>
    </>
  )
}

function StatusTabs({ tab, setTab, counts }: { tab: string; setTab: (t: any) => void; counts: Record<string, number> }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by status">
      {(['all', 'new', 'packed', 'shipped', 'delivered'] as const).map((s) => (
        <button key={s} role="tab" aria-selected={tab === s} onClick={() => setTab(s)} className={cn('rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition-colors', tab === s ? 'bg-ink text-cream' : 'bg-ink/6 text-ink/60 hover:text-ink')}>
          {s} {counts[s] > 0 && <span className="ml-1 opacity-60">{counts[s]}</span>}
        </button>
      ))}
    </div>
  )
}

function OrdersTable({ orders, advance, showAll }: { orders: Order[]; advance: (id: string) => void; showAll?: boolean }) {
  const list = showAll ? orders : orders.slice(0, 12)
  return (
    <div className="overflow-x-auto nice-scroll">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-ink/10 text-left text-xs font-semibold tracking-wide text-ink/45">
            <th className="pb-3 pr-4">Order</th><th className="pb-3 pr-4">Customer</th><th className="pb-3 pr-4">Items</th><th className="pb-3 pr-4">Total</th><th className="pb-3 pr-4">Status</th><th className="pb-3">Action</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {list.map((o) => {
              const meta = STATUS_META[o.status]
              const action = STATUS_ACTION[o.status]
              return (
                <motion.tr key={o.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-ink/6 last:border-0">
                  <td className="py-3.5 pr-4">
                    <p className="font-bold">{o.id}</p>
                    <p className="text-xs text-ink/45">{new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {o.city}</p>
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold">{o.customer}</p>
                    <p className="max-w-36 truncate text-xs text-ink/45">{o.email}</p>
                  </td>
                  <td className="py-3.5 pr-4 text-ink/70">{orderItemCount(o)} item{orderItemCount(o) === 1 ? '' : 's'}</td>
                  <td className="py-3.5 pr-4 font-bold">{formatPrice(o.total)}</td>
                  <td className="py-3.5 pr-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold" style={{ background: meta.bg, color: meta.colour }}>
                      {o.status === 'new' && <span className="size-1.5 rounded-full bg-current" />}{meta.label}
                    </span>
                  </td>
                  <td className="py-3.5">
                    {action ? (
                      <button onClick={() => advance(o.id)} className="group flex items-center gap-1 rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-cream transition-colors hover:bg-coral">
                        {action} <ChevronRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                      </button>
                    ) : (
                      <span className="text-xs text-ink/35">Done</span>
                    )}
                  </td>
                </motion.tr>
              )
            })}
          </AnimatePresence>
        </tbody>
      </table>
      {orders.length === 0 && <p className="py-10 text-center text-sm text-ink/50">No orders match your filters.</p>}
    </div>
  )
}

function OrdersView({ orders, tab, setTab, counts, advance }: { orders: Order[]; tab: string; setTab: (t: any) => void; counts: Record<string, number>; advance: (id: string) => void }) {
  return (
    <section className="rounded-card border border-ink/8 bg-white/70 p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">All orders</h2>
        <StatusTabs tab={tab} setTab={setTab} counts={counts} />
      </div>
      <OrdersTable orders={orders} advance={advance} showAll />
      <p className="mt-3 text-xs text-ink/45">{orders.length} order{orders.length === 1 ? '' : 's'} shown — the header search filters by id, customer, email or city.</p>
    </section>
  )
}

function ProductsView() {
  return (
    <section className="rounded-card border border-ink/8 bg-white/70 p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold">Catalogue</h2>
          <p className="text-xs text-ink/50">{PRODUCTS.length} pieces across {CATEGORIES.length} categories</p>
        </div>
        <Link to="/shop" className="rounded-full bg-ink px-4 py-2 text-xs font-bold text-cream transition-colors hover:bg-coral">Open storefront</Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {PRODUCTS.map((p) => (
          <Link key={p.id} to={`/product/${p.id}`} className="group overflow-hidden rounded-2xl border border-ink/8 bg-cream/60 transition-shadow hover:shadow-lg" data-cursor>
            <div className="relative">
              <SmartImage src={p.images[0]} alt={p.name} width={300} height={300} className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute left-2 top-2 rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-bold backdrop-blur">{CATEGORY_LABEL[p.category]}</span>
            </div>
            <div className="p-3">
              <p className="truncate text-sm font-bold group-hover:text-coral">{p.name}</p>
              <p className="mt-0.5 text-sm font-extrabold">{formatPrice(p.price)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function CustomersView({ orders }: { orders: Order[] }) {
  const { customers } = useAuth()
  const stats = useMemo(() => {
    const map = new Map<string, { orders: number; spent: number }>()
    for (const o of orders) {
      const cur = map.get(o.email) ?? { orders: 0, spent: 0 }
      cur.orders += 1
      cur.spent += o.total
      map.set(o.email, cur)
    }
    return map
  }, [orders])

  const rows = customers
    .map((c) => ({ ...c, ...(stats.get(c.email) ?? { orders: 0, spent: 0 }) }))
    .sort((a, b) => b.spent - a.spent)

  return (
    <section className="rounded-card border border-ink/8 bg-white/70 p-6">
      <div className="mb-5">
        <h2 className="text-lg font-extrabold">Customers</h2>
        <p className="text-xs text-ink/50">{customers.length} registered account{customers.length === 1 ? '' : 's'}</p>
      </div>
      <div className="overflow-x-auto nice-scroll">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-xs font-semibold tracking-wide text-ink/45">
              <th className="pb-3 pr-4">Customer</th><th className="pb-3 pr-4">Phone</th><th className="pb-3 pr-4">Orders</th><th className="pb-3 pr-4">Total spent</th><th className="pb-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.email} className="border-b border-ink/6 last:border-0">
                <td className="py-3.5 pr-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo/10 text-xs font-bold text-indigo">{c.name.charAt(0).toUpperCase()}</span>
                    <div>
                      <p className="font-bold">{c.name}</p>
                      <p className="text-xs text-ink/45">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 pr-4 text-ink/70">{c.phone || '—'}</td>
                <td className="py-3.5 pr-4 font-semibold">{c.orders}</td>
                <td className="py-3.5 pr-4 font-bold">{formatPrice(c.spent)}</td>
                <td className="py-3.5 text-xs text-ink/50">{new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="py-10 text-center text-sm text-ink/50">No registered customers yet.</p>}
      </div>
    </section>
  )
}

const SHIPPING_METHODS = [
  { name: 'Standard', desc: '5–7 days, tracked, carbon-neutral', price: '₹12', free: 'Free over ₹150', share: 68, colour: '#4a3aff' },
  { name: 'Express', desc: '2–3 days, tracked, priority handling', price: '₹29', free: 'Never free', share: 32, colour: '#ff5a3c' },
]

function ShippingView({ orders }: { orders: Order[] }) {
  const shipped = orders.filter((o) => o.status === 'shipped' || o.status === 'delivered').length
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-card border border-ink/8 bg-white/70 p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold"><Truck size={19} className="text-indigo" /> Delivery methods</h2>
        <p className="mt-1 text-xs text-ink/50">{shipped} orders have shipped or been delivered</p>
        <ul className="mt-5 space-y-4">
          {SHIPPING_METHODS.map((m) => (
            <li key={m.name} className="rounded-2xl border border-ink/8 bg-cream/60 p-4">
              <div className="flex items-center justify-between">
                <p className="font-bold">{m.name}</p>
                <p className="text-sm font-extrabold">{m.price} <span className="text-xs font-medium text-ink/45">{m.free}</span></p>
              </div>
              <p className="mt-1 text-xs text-ink/55">{m.desc}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink/8">
                <motion.div initial={{ width: 0 }} animate={{ width: `${m.share}%` }} transition={{ duration: 1, ease: 'easeOut' }} className="h-full rounded-full" style={{ background: m.colour }} />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-ink/50">{m.share}% of orders</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-card border border-ink/8 bg-white/70 p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold"><MapPin size={19} className="text-coral" /> Where orders are going</h2>
        <ul className="mt-5 space-y-3">
          {['Portland', 'Berlin', 'Lyon', 'Melbourne', 'Kyoto', 'Austin', 'Toronto', 'Oslo'].map((city, i) => {
            const n = orders.filter((o) => o.city === city).length
            return (
              <li key={city} className="flex items-center gap-3 text-sm">
                <span className="w-24 font-semibold">{city}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/8">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(n / 6) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.05 }} className="h-full rounded-full bg-mint" />
                </div>
                <span className="w-8 text-right font-bold text-ink/60">{n}</span>
              </li>
            )
          })}
        </ul>
        <div className="mt-6 flex items-center gap-2 rounded-2xl bg-sunny/25 p-4 text-sm font-medium text-ink/70">
          <Clock size={16} className="shrink-0 text-ink" /> Average time from order to delivery: <strong>4.2 days</strong>
        </div>
      </section>
    </div>
  )
}

const MOCK_RETURNS = [
  { id: 'R-2041', order: 'NO-1053', customer: 'Priya Sharma', reason: 'Changed their mind — colour not quite right', status: 'Approved', eta: 'Refund in 3–5 days', colour: '#3ddba7' },
  { id: 'R-2040', order: 'NO-1078', customer: 'Jon Bell', reason: 'Item arrived damaged in transit', status: 'Pickup scheduled', eta: 'Courier Friday', colour: '#ffc93c' },
  { id: 'R-2039', order: 'NO-1091', customer: 'Elin Andersson', reason: 'Ordered two, kept one', status: 'Awaiting item', eta: 'Due back Mar 2', colour: '#ff9ec4' },
  { id: 'R-2038', order: 'NO-1112', customer: 'Hugo Santos', reason: 'Doesn\'t fit the room', status: 'Approved', eta: 'Refund in 3–5 days', colour: '#3ddba7' },
]

function ReturnsView({ orders }: { orders: Order[] }) {
  const delivered = orders.filter((o) => o.status === 'delivered').length
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <section className="rounded-card border border-ink/8 bg-white/70 p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold"><RotateCcw size={19} className="text-mint" /> Returns overview</h2>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-mint/20 p-4">
            <p className="text-3xl font-black"><CountUp to={MOCK_RETURNS.length} /></p>
            <p className="text-xs font-semibold text-ink/55">Open returns</p>
          </div>
          <div className="rounded-2xl bg-ink/5 p-4">
            <p className="text-3xl font-black"><CountUp to={delivered} /></p>
            <p className="text-xs font-semibold text-ink/55">Delivered orders eligible</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink/60">
          Every piece can be returned within 60 days — no questions, no restocking fee. Damaged or faulty items are collected free and refunded in full.
        </p>
      </section>
      <section className="rounded-card border border-ink/8 bg-white/70 p-6">
        <h2 className="mb-4 text-lg font-extrabold">Return requests</h2>
        <ul className="space-y-3">
          {MOCK_RETURNS.map((r) => (
            <li key={r.id} className="flex items-start gap-4 rounded-2xl border border-ink/8 bg-cream/60 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full text-xs font-black text-white" style={{ background: r.colour }}>{r.id.slice(-2)}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold">{r.customer}</p>
                  <span className="rounded-full bg-ink/8 px-2.5 py-0.5 text-[10px] font-bold">{r.status}</span>
                </div>
                <p className="mt-0.5 text-sm text-ink/60">{r.reason}</p>
                <p className="mt-1 text-xs font-semibold text-ink/45">Order {r.order} · {r.eta}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

/* ---------- bits continued ---------- */

function KpiCard({ label, value, prefix = '', spark, colour, trend }: { label: string; value: number; prefix?: string; spark: number[]; colour: string; trend: number }) {
  const up = trend >= 0
  return (
    <motion.section layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-card border border-ink/8 bg-white/70 p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm font-semibold text-ink/55">{label}</p>
        <span className={cn('flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold', up ? 'bg-mint/25 text-emerald-800' : 'bg-coral/15 text-coral')}>
          {up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}{Math.abs(trend)}%
        </span>
      </div>
      <p className="mt-2 text-3xl font-black tracking-tight">{prefix}<CountUp to={value} /></p>
      <div className="mt-1"><Sparkline data={spark} colour={colour} /></div>
    </motion.section>
  )
}

function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-ink/10 bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <p className="mb-1 font-bold">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="flex items-center gap-2 font-semibold" style={{ color: p.color ?? p.stroke }}>
          <span className="size-2 rounded-full" style={{ background: p.color ?? p.stroke }} />
          {p.name}: {p.dataKey === 'revenue' ? formatPrice(p.value) : p.value}
        </p>
      ))}
    </div>
  )
}

function DonutTip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const p = payload[0]
  return (
    <div className="rounded-xl border border-ink/10 bg-white px-3.5 py-2 text-xs shadow-lg">
      <p className="font-bold">{p.name}</p>
      <p className="font-semibold text-ink/60">{formatPrice(p.value)}</p>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36" />)}
      </div>
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
      <Skeleton className="h-64" />
    </div>
  )
}
