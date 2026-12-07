import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEMO_ADMINS, DEMO_CUSTOMER, SESSION_KEY, USERS_KEY, REMEMBER_KEY } from '../data/auth'
import { hashPassword } from '../lib/crypto'

export type Role = 'customer' | 'admin'

export interface SessionUser {
  role: Role
  name: string
  email: string
}

export interface CustomerAccount {
  name: string
  email: string
  phone: string
  passwordHash: string
  createdAt: number
}

interface AuthValue {
  user: SessionUser | null
  role: Role | null
  isAdmin: boolean
  isCustomer: boolean
  customers: CustomerAccount[]
  register: (input: { name: string; email: string; phone: string; password: string }) => Promise<{ ok: boolean; error?: string }>
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  adminLogin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function saveJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch { /* noop */ }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => loadJSON<SessionUser | null>(SESSION_KEY, null))
  const [customers, setCustomers] = useState<CustomerAccount[]>(() => {
    const list = loadJSON<CustomerAccount[]>(USERS_KEY, [])
    return list
  })

  // Seed demo customer once
  useEffect(() => {
    setCustomers((prev) => {
      if (prev.some((c) => c.email === DEMO_CUSTOMER.email)) return prev
      const seeded: CustomerAccount = {
        name: DEMO_CUSTOMER.name,
        email: DEMO_CUSTOMER.email,
        phone: DEMO_CUSTOMER.phone,
        passwordHash: '', // filled async below
        createdAt: Date.now(),
      }
      hashPassword(DEMO_CUSTOMER.password).then((h) => {
        setCustomers((cur) => {
          const next = cur.map((c) => (c.email === seeded.email && !c.passwordHash ? { ...c, passwordHash: h } : c))
          saveJSON(USERS_KEY, next)
          return next
        })
      })
      const next = [...prev, seeded]
      saveJSON(USERS_KEY, next)
      return next
    })
  }, [])

  useEffect(() => saveJSON(SESSION_KEY, user), [user])
  useEffect(() => saveJSON(USERS_KEY, customers), [customers])

  const register = useCallback(
    async ({ name, email, phone, password }: { name: string; email: string; phone: string; password: string }) => {
      const em = email.trim().toLowerCase()
      if (customers.some((c) => c.email === em)) return { ok: false, error: 'An account with this email already exists' }
      const account: CustomerAccount = {
        name: name.trim(),
        email: em,
        phone: phone.trim(),
        passwordHash: await hashPassword(password),
        createdAt: Date.now(),
      }
      setCustomers((prev) => [...prev, account])
      setUser({ role: 'customer', name: account.name, email: account.email })
      return { ok: true }
    },
    [customers],
  )

  const login = useCallback(
    async (email: string, password: string) => {
      const em = email.trim().toLowerCase()
      const account = customers.find((c) => c.email === em)
      if (!account) return { ok: false, error: 'No account found with this email' }
      if (account.passwordHash && (await hashPassword(password)) !== account.passwordHash) {
        return { ok: false, error: 'Incorrect password — try again' }
      }
      setUser({ role: 'customer', name: account.name, email: account.email })
      return { ok: true }
    },
    [customers],
  )

  const adminLogin = useCallback(async (email: string, password: string) => {
    const em = email.trim().toLowerCase()
    const admin = DEMO_ADMINS.find((a) => a.email.toLowerCase() === em)
    if (!admin) return { ok: false, error: 'Unknown admin email' }
    if (admin.password !== password) return { ok: false, error: 'Incorrect admin password' }
    setUser({ role: 'admin', name: admin.name, email: admin.email })
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    try {
      localStorage.removeItem(REMEMBER_KEY)
    } catch { /* noop */ }
  }, [])

  const value = useMemo<AuthValue>(
    () => ({
      user,
      role: user?.role ?? null,
      isAdmin: user?.role === 'admin',
      isCustomer: user?.role === 'customer',
      customers,
      register,
      login,
      adminLogin,
      logout,
    }),
    [user, customers, register, login, adminLogin, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
