import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion'
import { ShoppingBag, Menu, X, User, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useCart } from '../store/cart'
import { useAuth } from '../store/auth'
import LogoutButton from './auth/LogoutButton'
import { cn } from '../lib/utils'

interface NavItem {
  to: string
  label: string
  cat?: string
}

const links: NavItem[] = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/shop?cat=seating', label: 'Seating', cat: 'seating' },
  { to: '/shop?cat=lighting', label: 'Lighting', cat: 'lighting' },
  { to: '/shop?cat=textiles', label: 'Textiles', cat: 'textiles' },
]

export default function Navbar() {
  const { count, openCart, bumpKey } = useCart()
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { scrollY } = useScroll()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 40))

  useEffect(() => setMenuOpen(false), [location.pathname, location.search])

  const isActive = (l: NavItem) => {
    if (l.cat) return location.pathname === '/shop' && searchParams.get('cat') === l.cat
    if (l.to === '/') return location.pathname === '/'
    return location.pathname === l.to
  }

  const linkCls = (active: boolean) =>
    cn(
      'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
      active ? 'bg-ink text-cream' : 'text-ink/70 hover:bg-ink/5 hover:text-ink',
    )

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 md:px-6 md:pt-4"
      >
        <nav
          className={cn(
            'flex w-full max-w-5xl items-center justify-between gap-2 rounded-full border border-ink/8 bg-cream/80 px-4 py-2.5 backdrop-blur-xl transition-all duration-500 md:px-5',
            scrolled ? 'shadow-[0_12px_40px_-18px_rgba(22,19,15,0.35)]' : 'shadow-none',
          )}
          aria-label="Main"
        >
          <Link to="/" className="flex items-center gap-2 px-1" aria-label="NOOK home">
            <span className="grid size-8 place-items-center rounded-full bg-ink text-base font-black text-cream">n</span>
            <span className="text-lg font-extrabold tracking-tight">NOOK</span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <Link key={l.label} to={l.to} className={linkCls(isActive(l))} aria-current={isActive(l) ? 'page' : undefined}>
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="hidden items-center gap-1.5 rounded-full bg-coral px-4 py-2 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(255,90,60,0.7)] transition-transform hover:scale-105 sm:flex"
              >
                <ShieldCheck size={15} /> Back to admin
              </Link>
            )}
            <Link
              to={user ? '/profile' : '/login'}
              className="flex items-center gap-2 rounded-full border border-ink/10 bg-white/60 py-1 pl-1 pr-3 transition-colors hover:bg-white"
              aria-label={user ? `Account — ${user.name}` : 'Sign in'}
              title={user ? user.name : 'Sign in'}
            >
              {user ? (
                <>
                  <span className="grid size-8 place-items-center rounded-full bg-indigo text-xs font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-24 truncate text-sm font-semibold md:block">{user.name.split(' ')[0]}</span>
                </>
              ) : (
                <span className="grid size-10 place-items-center"><User size={17} strokeWidth={2.2} /></span>
              )}
            </Link>
            {user?.role === 'customer' && <LogoutButton iconOnly className="!border-transparent !bg-transparent hover:!bg-ink/5" />}
            <button
              onClick={openCart}
              className="relative grid size-10 place-items-center rounded-full border border-ink/10 bg-white/60 transition-colors hover:bg-white"
              aria-label={`Open bag, ${count} items`}
            >
              <ShoppingBag size={18} strokeWidth={2.2} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={bumpKey}
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.3, 1] }}
                    exit={{ scale: 0 }}
                    transition={{ duration: 0.4, times: [0, 0.6, 1] }}
                    className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-coral text-[10px] font-bold text-white"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button
              className="grid size-10 place-items-center rounded-full border border-ink/10 bg-white/60 lg:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed inset-x-4 top-20 z-40 rounded-card border border-ink/8 bg-cream p-4 shadow-xl lg:hidden"
          >
            {links.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                className={cn(
                  'block rounded-2xl px-4 py-3 text-base font-semibold',
                  isActive(l) ? 'bg-ink text-cream' : 'hover:bg-ink/5',
                )}
              >
                {l.label}
              </Link>
            ))}
            {user?.role === 'admin' && (
              <Link to="/admin" className="mt-1 flex items-center gap-2 rounded-2xl bg-coral px-4 py-3 text-base font-bold text-white">
                <ShieldCheck size={17} /> Back to admin dashboard
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
