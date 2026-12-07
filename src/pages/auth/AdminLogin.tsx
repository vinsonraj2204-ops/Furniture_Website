import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mail, Lock, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../store/auth'
import Button from '../../components/Button'
import { cn } from '../../lib/utils'

const ease = [0.22, 1, 0.36, 1] as const

export default function AdminLogin() {
  const { adminLogin, user } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user?.role === 'admin') navigate('/admin', { replace: true })
  }, [user, navigate])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!email.trim()) errs.email = 'Admin email is required'
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errs.email = 'Enter a valid email'
    if (!password) errs.password = 'Password is required'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setLoading(true)
    const res = await adminLogin(email, password)
    setLoading(false)
    if (!res.ok) {
      setErrors({ form: res.error ?? 'Admin login failed' })
      return
    }
    navigate('/admin', { replace: true })
  }

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-ink px-5 py-16">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="w-full max-w-md">
        <Link to="/" className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-cream/50 hover:text-cream" data-cursor>
          <ArrowLeft size={15} /> Back to NOOK
        </Link>

        <div className="rounded-card bg-[#1d1913] p-8 text-cream shadow-2xl md:p-10">
          <span className="grid size-12 place-items-center rounded-2xl bg-coral/15 text-coral"><ShieldCheck size={22} /></span>
          <h1 className="mt-5 text-3xl font-black tracking-tight">Admin sign in</h1>
          <p className="mt-2 text-sm text-cream/55">Restricted area — store staff only.</p>

          <form onSubmit={submit} noValidate className="mt-7 space-y-4">
            <div>
              <label htmlFor="adm-email" className="mb-1.5 block text-sm font-semibold">Admin email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/35" />
                <input id="adm-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined, form: undefined })) }} placeholder="admin@nook.com" autoComplete="username" className={cn('h-13 w-full rounded-xl border bg-white/8 px-4 pl-11 text-sm text-cream placeholder-cream/30 transition-colors focus:outline-none', errors.email ? 'border-coral' : 'border-white/15 focus:border-white/40')} aria-invalid={!!errors.email} />
              </div>
              {errors.email && <p className="mt-1 text-xs font-semibold text-coral" role="alert">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="adm-pass" className="mb-1.5 block text-sm font-semibold">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/35" />
                <input id="adm-pass" type="password" value={password} onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: undefined, form: undefined })) }} placeholder="••••••••" autoComplete="current-password" className={cn('h-13 w-full rounded-xl border bg-white/8 px-4 pl-11 text-sm text-cream placeholder-cream/30 transition-colors focus:outline-none', errors.password ? 'border-coral' : 'border-white/15 focus:border-white/40')} aria-invalid={!!errors.password} />
              </div>
              {errors.password && <p className="mt-1 text-xs font-semibold text-coral" role="alert">{errors.password}</p>}
            </div>

            {errors.form && (
              <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-coral/15 px-4 py-2.5 text-sm font-semibold text-coral" role="alert">
                {errors.form}
              </motion.p>
            )}

            <Button type="submit" variant="colour" colour="#ff5a3c" disabled={loading} className="w-full py-4 text-base">
              {loading ? 'Checking credentials…' : 'Sign in as admin'} <ArrowRight size={17} />
            </Button>
          </form>

          <p className="mt-6 rounded-xl bg-white/5 px-4 py-3 text-center text-xs text-cream/45">
            Demo access — admin@nook.com / Admin@123
          </p>
          <p className="mt-4 text-center text-sm text-cream/55">
            Customer? <Link to="/login" className="font-bold text-cream underline-offset-4 hover:underline" data-cursor>Sign in here</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
