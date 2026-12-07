import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Phone, CalendarDays, Package, ChevronRight } from 'lucide-react'
import { useAuth } from '../../store/auth'
import LogoutButton from '../../components/auth/LogoutButton'

function loadOrders() {
  try {
    const raw = localStorage.getItem('nook-orders')
    return raw ? (JSON.parse(raw) as unknown[]).length : 0
  } catch {
    return 0
  }
}

export default function Profile() {
  const { user, customers } = useAuth()
  const account = customers.find((c) => c.email === user?.email)
  const orderCount = loadOrders()
  const initial = (user?.name ?? '?').charAt(0).toUpperCase()

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 md:px-8 md:pt-36">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-card bg-indigo p-8 text-white md:p-12">
        <div className="flex flex-wrap items-center gap-6">
          <span className="grid size-20 place-items-center rounded-full bg-white/15 text-3xl font-black backdrop-blur md:size-24">{initial}</span>
          <div>
            <h1 className="text-3xl font-black tracking-tight md:text-4xl">{user?.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-white/75"><Mail size={15} /> {user?.email}</p>
            {account?.phone && <p className="mt-0.5 flex items-center gap-1.5 text-white/75"><Phone size={15} /> {account.phone}</p>}
            <p className="mt-0.5 flex items-center gap-1.5 text-white/75"><CalendarDays size={15} /> Member since {account ? new Date(account.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'recently'}</p>
          </div>
        </div>
      </motion.div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-ink/8 bg-white/60 p-5">
          <Package size={20} className="text-coral" />
          <p className="mt-2 text-2xl font-black">{orderCount}</p>
          <p className="text-xs font-semibold text-ink/55">Orders placed</p>
        </div>
        <Link to="/my-orders" className="group rounded-card border border-ink/8 bg-white/60 p-5 transition-shadow hover:shadow-md">
          <p className="font-bold">Order history</p>
          <p className="mt-1 text-sm text-ink/55">Track everything you've bought</p>
          <p className="mt-2 flex items-center gap-1 text-sm font-bold text-coral">View orders <ChevronRight size={15} className="transition-transform group-hover:translate-x-0.5" /></p>
        </Link>
        <Link to="/shop" className="group rounded-card border border-ink/8 bg-white/60 p-5 transition-shadow hover:shadow-md">
          <p className="font-bold">Keep browsing</p>
          <p className="mt-1 text-sm text-ink/55">Back to the collection</p>
          <p className="mt-2 flex items-center gap-1 text-sm font-bold text-coral">Shop now <ChevronRight size={15} className="transition-transform group-hover:translate-x-0.5" /></p>
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-card border border-ink/8 bg-white/60 p-6">
        <div>
          <p className="font-bold">Signed in as {user?.email}</p>
          <p className="text-sm text-ink/55">Your session is saved on this device.</p>
        </div>
        <LogoutButton />
      </div>
    </div>
  )
}
