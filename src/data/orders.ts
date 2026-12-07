import { PRODUCTS } from './products'

export type OrderStatus = 'new' | 'packed' | 'shipped' | 'delivered'

export interface OrderItem {
  productId: string
  qty: number
  colour: string
  price: number
}

export interface Order {
  id: string
  customer: string
  email: string
  city: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  createdAt: number // epoch ms
}

const NAMES = [
  'Ava Chen', 'Liam O\'Connor', 'Sofia Marchetti', 'Noah Kim', 'Isla Bergström',
  'Ethan Wright', 'Mia Tanaka', 'Lucas Moreau', 'Amara Diallo', 'Oliver Novak',
  'Freya Larsen', 'Raj Patel', 'Clara Dubois', 'Jonas Weber', 'Nina Petrova',
  'Theo Almeida', 'Zara Hussain', 'Felix Braun', 'Ivy Nakamura', 'Oscar Lindqvist',
  'Lena Fischer', 'Marco Rossi', 'Tara O\'Brien', 'Hugo Santos', 'Elin Andersson',
  'Kai Watanabe', 'Ruby Collins', 'Anders Nilsson', 'Priya Sharma', 'Jon Bell',
]

const CITIES = ['Portland', 'Berlin', 'Lyon', 'Melbourne', 'Kyoto', 'Copenhagen', 'Austin', 'Toronto', 'Amsterdam', 'Oslo', 'Barcelona', 'Wellington']

const STATUSES: OrderStatus[] = ['new', 'new', 'new', 'packed', 'packed', 'shipped', 'shipped', 'delivered', 'delivered', 'delivered']

// Deterministic pseudo-random so the data is stable between reloads
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(20261207)
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)]

const DAY = 24 * 60 * 60 * 1000
const now = Date.now()

export const ORDERS: Order[] = Array.from({ length: 30 }, (_, i) => {
  const itemCount = 1 + Math.floor(rand() * 3)
  const used = new Set<string>()
  const items: OrderItem[] = []
  for (let j = 0; j < itemCount; j++) {
    let p = pick(PRODUCTS)
    while (used.has(p.id)) p = pick(PRODUCTS)
    used.add(p.id)
    items.push({
      productId: p.id,
      qty: 1 + Math.floor(rand() * 2),
      colour: pick(p.colours).name,
      price: p.price,
    })
  }
  const total = items.reduce((s, it) => s + it.price * it.qty, 0) + (rand() > 0.5 ? 0 : 12)
  const ageDays = Math.floor(rand() * 90)
  const name = NAMES[i % NAMES.length]
  return {
    id: `NO-${1042 + i * 7 + Math.floor(rand() * 5)}`,
    customer: name,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`,
    city: pick(CITIES),
    items,
    total: Math.round(total),
    status: STATUSES[i % STATUSES.length],
    createdAt: now - ageDays * DAY - Math.floor(rand() * DAY * 0.8),
  }
}).sort((a, b) => b.createdAt - a.createdAt)

export function orderItemCount(o: Order) {
  return o.items.reduce((s, i) => s + i.qty, 0)
}

export function productName(id: string) {
  return PRODUCTS.find((p) => p.id === id)?.name ?? 'Unknown piece'
}

export interface DayPoint {
  day: string // 'Dec 1'
  revenue: number
  orders: number
}

/** Aggregate orders into per-day buckets for the last `days` days. */
export function dailySeries(orders: Order[], days: number): DayPoint[] {
  const buckets = new Map<string, { revenue: number; orders: number }>()
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - (days - 1))

  for (let d = 0; d < days; d++) {
    const date = new Date(start)
    date.setDate(start.getDate() + d)
    buckets.set(date.toISOString().slice(0, 10), { revenue: 0, orders: 0 })
  }

  for (const o of orders) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10)
    const b = buckets.get(key)
    if (b) {
      b.revenue += o.total
      b.orders += 1
    }
  }

  return [...buckets.entries()].map(([iso, v]) => {
    const d = new Date(iso + 'T12:00:00')
    return {
      day: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: Math.round(v.revenue),
      orders: v.orders,
    }
  })
}

export const STATUS_META: Record<OrderStatus, { label: string; colour: string; bg: string }> = {
  new: { label: 'New', colour: '#16130f', bg: '#ffc93c' },
  packed: { label: 'Packed', colour: '#16130f', bg: '#4a3aff' },
  shipped: { label: 'Shipped', colour: '#fff', bg: '#ff5a3c' },
  delivered: { label: 'Delivered', colour: '#16130f', bg: '#3ddba7' },
}

const STATUS_FLOW: Record<OrderStatus, OrderStatus | null> = {
  new: 'packed',
  packed: 'shipped',
  shipped: 'delivered',
  delivered: null,
}

export function nextStatus(s: OrderStatus) {
  return STATUS_FLOW[s]
}

export const STATUS_ACTION: Record<OrderStatus, string | null> = {
  new: 'Mark packed',
  packed: 'Mark shipped',
  shipped: 'Mark delivered',
  delivered: null,
}
