import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mail, Lock, ArrowRight, ArrowLeft, Eye, EyeOff, Check } from 'lucide-react'
import { useAuth } from '../../store/auth'
import { REMEMBER_KEY, DEMO_CUSTOMER } from '../../data/auth'
import Button from '../../components/Button'
import { cn } from '../../lib/utils'

const ease = [0.22, 1, 0.36, 1] as const

export default function Login() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState(() => {
    try { return localStorage.getItem(REMEMBER_KEY) ?? '' } catch { return '' }
  })
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [remember, setRemember] = useState(() => {
    try { return !!localStorage.getItem(REMEMBER_KEY) } catch { return false }
  })
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [loading, setLoading] = useState(false)

  const from = (location.state as { from?: string } | null)?.from ?? '/'

  useEffect(() => {
    if (user?.role === 'customer') navigate(from, { replace: true })
    if (user?.role === 'admin') navigate('/admin', { replace: true })
  }, [user, from, navigate])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!email.trim()) errs.email = 'Email is required'
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errs.email = 'Enter a valid email address'
    if (!password) errs.password = 'Password is required'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setLoading(true)
    const res = await login(email, password)
    setLoading(false)
    if (!res.ok) {
      setErrors({ form: res.error ?? 'Login failed — please try again' })
      return
    }
    try {
      if (remember) localStorage.setItem(REMEMBER_KEY, email.trim().toLowerCase())
      else localStorage.removeItem(REMEMBER_KEY)
    } catch { /* noop */ }
    navigate(from, { replace: true })
  }

  const fillDemo = () => {
    setEmail(DEMO_CUSTOMER.email)
    setPassword(DEMO_CUSTOMER.password)
    setErrors({})
  }

  return (
    <div className="grid min-h-[100svh] lg:grid-cols-2">
      {/* brand panel */}
      <div className="relative hidden overflow-hidden bg-indigo lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute -left-24 top-16 size-96 rounded-full bg-blush/40 blur-3xl" />
        <div className="absolute -bottom-20 -right-16 size-[28rem] rounded-full bg-coral/40 blur-3xl" />
        <Link to="/" className="relative flex items-center gap-2 text-lg font-extrabold text-white" data-cursor>
          <span className="grid size-9 place-items-center rounded-full bg-white/15 text-base">n</span> NOOK
        </Link>
        <div className="relative">
          <motion.h2 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease }} className="max-w-md text-5xl font-black leading-[1.02] tracking-tight text-white xl:text-6xl">
            Welcome to NOOK.
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.7, ease }} className="mt-5 max-w-sm text-lg text-white/75">
            Discover furniture that feels like home — made slowly, built to last, priced with care.
          </motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-8 flex flex-wrap gap-3">
            {['Free shipping ₹150+', '60-day returns', 'Repairs for life'].map((t) => (
              <span key={t} className="flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur">
                <Check size={14} /> {t}
              </span>
            ))}
          </motion.div>
        </div>
        <p className="relative text-sm text-white/50">© {new Date().getFullYear()} NOOK Studio</p>
      </div>

      {/* form panel */}
      <div className="flex items-center justify-center px-5 py-16">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/55 hover:text-ink" data-cursor>
            <ArrowLeft size={15} /> Back to NOOK
          </Link>

          <h1 className="text-4xl font-black tracking-tight md:text-5xl">Sign in</h1>
          <p className="mt-2 text-ink/60">Welcome back — your slow home missed you.</p>

          <form onSubmit={submit} noValidate className="mt-8 space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined, form: undefined })) }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className={cn('h-13 w-full rounded-xl border bg-white/80 px-4 pl-11 text-sm transition-colors focus:outline-none', errors.email ? 'border-coral' : 'border-ink/15 focus:border-ink/50')}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'login-email-err' : undefined}
                />
              </div>
              {errors.email && <p id="login-email-err" className="mt-1 text-xs font-semibold text-coral" role="alert">{errors.email}</p>}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-pass" className="block text-sm font-semibold">Password</label>
                <button type="button" className="text-xs font-semibold text-ink/55 underline-offset-4 hover:underline" data-cursor>Forgot password?</button>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                <input
                  id="login-pass"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: undefined, form: undefined })) }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={cn('h-13 w-full rounded-xl border bg-white/80 px-4 pl-11 pr-11 text-sm transition-colors focus:outline-none', errors.password ? 'border-coral' : 'border-ink/15 focus:border-ink/50')}
                  aria-invalid={!!errors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 transition-colors hover:text-ink"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs font-semibold text-coral" role="alert">{errors.password}</p>}
            </div>

            <label className="flex items-center gap-2.5 text-sm font-medium text-ink/70" data-cursor>
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 rounded accent-[#4a3aff]" />
              Remember me
            </label>

            {errors.form && (
              <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-coral/10 px-4 py-2.5 text-sm font-semibold text-coral" role="alert">
                {errors.form}
              </motion.p>
            )}

            <Button type="submit" disabled={loading} className="w-full py-4 text-base">
              {loading ? 'Signing you in…' : 'Sign in'} <ArrowRight size={17} />
            </Button>
          </form>

          <div className="my-6 flex items-center gap-4 text-xs font-semibold text-ink/40">
            <span className="h-px flex-1 bg-ink/10" /> or <span className="h-px flex-1 bg-ink/10" />
          </div>

          <button onClick={fillDemo} className="w-full rounded-full border border-dashed border-ink/25 bg-ink/4 py-3 text-sm font-semibold text-ink/70 transition-colors hover:border-ink/50 hover:bg-ink/8" data-cursor>
            Use demo account — {DEMO_CUSTOMER.email}
          </button>

          <p className="mt-6 text-center text-sm text-ink/55">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-ink underline-offset-4 hover:underline" data-cursor>Create an account</Link>
          </p>
          <p className="mt-3 text-center text-xs text-ink/40">
            Store staff? <Link to="/admin/login" className="font-semibold text-ink/60 underline-offset-4 hover:underline" data-cursor>Admin sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
