import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Mail, Phone, Lock, ArrowRight, ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../store/auth'
import Button from '../../components/Button'
import { cn } from '../../lib/utils'

const ease = [0.22, 1, 0.36, 1] as const

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [terms, setTerms] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((p) => ({ ...p, [k]: '' }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = 'Full name is required'
    if (!form.email.trim()) errs.email = 'Email is required'
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errs.email = 'Enter a valid email address'
    if (!form.phone.trim()) errs.phone = 'Phone number is required'
    else if (!/^[+\d][\d\s-]{7,}$/.test(form.phone.trim())) errs.phone = 'Enter a valid phone number'
    if (!form.password) errs.password = 'Password is required'
    else if (form.password.length < 8) errs.password = 'Use at least 8 characters'
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match'
    if (!terms) errs.terms = 'Please agree to the terms to continue'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setLoading(true)
    const res = await register({ name: form.name, email: form.email, phone: form.phone, password: form.password })
    setLoading(false)
    if (!res.ok) {
      setErrors({ email: res.error ?? 'Registration failed' })
      return
    }
    navigate('/home', { replace: true })
  }

  const inputCls = (bad?: string) =>
    cn('h-13 w-full rounded-xl border bg-white/80 px-4 pl-11 text-sm transition-colors focus:outline-none', bad ? 'border-coral' : 'border-ink/15 focus:border-ink/50')

  const Field = ({ id, label, icon, error, children }: { id: string; label: string; icon: React.ReactNode; error?: string; children: React.ReactNode }) => (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35">{icon}</span>
        {children}
      </div>
      {error && <p className="mt-1 text-xs font-semibold text-coral" role="alert">{error}</p>}
    </div>
  )

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-seat/30 px-5 py-16">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="w-full max-w-lg">
        <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink/55 hover:text-ink" data-cursor>
          <ArrowLeft size={15} /> Back to NOOK
        </Link>

        <div className="rounded-card border border-ink/8 bg-white/70 p-7 shadow-[0_30px_80px_-40px_rgba(22,19,15,0.35)] backdrop-blur md:p-10">
          <h1 className="text-4xl font-black tracking-tight">Create your account</h1>
          <p className="mt-2 text-ink/60">Join NOOK — track orders, save pieces, check out faster.</p>

          <form onSubmit={submit} noValidate className="mt-8 space-y-4">
            <Field id="reg-name" label="Full name" icon={<User size={16} />} error={errors.name}>
              <input id="reg-name" value={form.name} onChange={set('name')} placeholder="Ada Lovelace" autoComplete="name" className={inputCls(errors.name)} aria-invalid={!!errors.name} />
            </Field>
            <Field id="reg-email" label="Email address" icon={<Mail size={16} />} error={errors.email}>
              <input id="reg-email" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" className={inputCls(errors.email)} aria-invalid={!!errors.email} />
            </Field>
            <Field id="reg-phone" label="Phone number" icon={<Phone size={16} />} error={errors.phone}>
              <input id="reg-phone" type="tel" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" autoComplete="tel" className={inputCls(errors.phone)} aria-invalid={!!errors.phone} />
            </Field>
            <Field id="reg-pass" label="Password" icon={<Lock size={16} />} error={errors.password}>
              <input id="reg-pass" type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')} placeholder="At least 8 characters" autoComplete="new-password" className={cn(inputCls(errors.password), 'pr-11')} aria-invalid={!!errors.password} />
              <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink" aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </Field>
            <Field id="reg-confirm" label="Confirm password" icon={<Lock size={16} />} error={errors.confirm}>
              <input id="reg-confirm" type={showPw ? 'text' : 'password'} value={form.confirm} onChange={set('confirm')} placeholder="Repeat your password" autoComplete="new-password" className={inputCls(errors.confirm)} aria-invalid={!!errors.confirm} />
            </Field>

            <label className="flex items-start gap-2.5 text-sm text-ink/70" data-cursor>
              <input type="checkbox" checked={terms} onChange={(e) => { setTerms(e.target.checked); setErrors((p) => ({ ...p, terms: '' })) }} className="mt-0.5 size-4 rounded accent-[#4a3aff]" aria-invalid={!!errors.terms} />
              <span>I agree to the <span className="font-semibold underline underline-offset-2">Terms and Conditions</span> and <span className="font-semibold underline underline-offset-2">Privacy Policy</span>.</span>
            </label>
            {errors.terms && <p className="-mt-2 text-xs font-semibold text-coral" role="alert">{errors.terms}</p>}

            <Button type="submit" disabled={loading} className="w-full py-4 text-base">
              {loading ? 'Creating your account…' : 'Create account'} <ArrowRight size={17} />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink/55">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-ink underline-offset-4 hover:underline" data-cursor>Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
