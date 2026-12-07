import { useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CartProvider } from './store/cart'
import { AuthProvider, useAuth } from './store/auth'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import { RequireAuth, RequireAdmin } from './components/auth/ProtectedRoute'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import NotFound from './pages/NotFound'
import Checkout from './pages/Checkout'
import Admin from './pages/Admin'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import AdminLogin from './pages/auth/AdminLogin'
import CartPage from './pages/customer/CartPage'
import MyOrders from './pages/customer/MyOrders'
import Profile from './pages/customer/Profile'

gsap.registerPlugin(ScrollTrigger)

const WIPE_COLOURS = ['#ff5a3c', '#4a3aff', '#ffc93c', '#3ddba7', '#ff9ec4']
const AUTH_PATHS = ['/login', '/register', '/admin/login']

function ScrollManager() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    ScrollTrigger.refresh()
  }, [pathname])
  return null
}

function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [])
  return null
}

function useBareChrome() {
  const { pathname } = useLocation()
  return AUTH_PATHS.includes(pathname) || pathname.startsWith('/admin')
}

function TopChrome() {
  const bare = useBareChrome()
  if (bare) return null
  return <Navbar />
}

function BottomChrome() {
  const bare = useBareChrome()
  if (bare) return null
  return (
    <>
      <Footer />
      <CartDrawer />
    </>
  )
}

type AdminView = 'overview' | 'orders' | 'products' | 'customers' | 'shipping' | 'returns' | 'analytics'

function AdminRoute({ view }: { view: AdminView }) {
  const initial = view === 'analytics' ? 'overview' : view
  return (
    <RequireAdmin>
      <Admin key={initial} initialView={initial} />
    </RequireAdmin>
  )
}

/** `/` is a smart entry point: guests → /login, anyone signed in → /home. */
function RootRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to="/home" replace />
}

function AnimatedRoutes() {
  const location = useLocation()
  const [wipe, setWipe] = useState<number | null>(null)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (!reduced) {
      const i = Math.floor(Math.random() * WIPE_COLOURS.length)
      setWipe(i)
      const t = window.setTimeout(() => setWipe(null), 500)
      return () => window.clearTimeout(t)
    }
  }, [location.pathname])

  const customer = (el: ReactNode) => <RequireAuth>{el}</RequireAuth>

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="min-h-screen"
        >
          <Routes location={location}>
            {/* public auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* entry point — resolves to /login or /home */}
            <Route path="/" element={<RootRedirect />} />

            {/* customer routes — any signed-in user (admins can preview) */}
            <Route path="/home" element={customer(<Home />)} />
            <Route path="/shop" element={customer(<Shop />)} />
            <Route path="/product/:id" element={customer(<Product />)} />
            <Route path="/cart" element={customer(<CartPage />)} />
            <Route path="/checkout" element={customer(<Checkout />)} />
            <Route path="/my-orders" element={customer(<MyOrders />)} />
            <Route path="/profile" element={customer(<Profile />)} />

            {/* admin routes — admin role required */}
            <Route path="/admin" element={<AdminRoute view="overview" />} />
            <Route path="/admin/orders" element={<AdminRoute view="orders" />} />
            <Route path="/admin/products" element={<AdminRoute view="products" />} />
            <Route path="/admin/customers" element={<AdminRoute view="customers" />} />
            <Route path="/admin/analytics" element={<AdminRoute view="analytics" />} />
            <Route path="/admin/shipping" element={<AdminRoute view="shipping" />} />
            <Route path="/admin/returns" element={<AdminRoute view="returns" />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.main>
      </AnimatePresence>

      {/* coloured wipe overlay */}
      <AnimatePresence>
        {wipe !== null && (
          <motion.div
            key={wipe}
            className="pointer-events-none fixed inset-0 z-[95]"
            style={{ background: WIPE_COLOURS[wipe] }}
            initial={{ scaleY: 0, transformOrigin: 'top' }}
            animate={{ scaleY: [0, 1, 1, 0], transformOrigin: ['top', 'top', 'bottom', 'bottom'] }}
            transition={{ duration: 0.5, times: [0, 0.4, 0.6, 1], ease: 'easeInOut' }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <AuthProvider>
          <SmoothScroll />
          <ScrollManager />
          <TopChrome />
          <AnimatedRoutes />
          <BottomChrome />
        </AuthProvider>
      </CartProvider>
    </BrowserRouter>
  )
}
