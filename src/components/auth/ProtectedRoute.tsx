import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../store/auth'

/** Customer-only routes. Admins are bounced to /admin, guests to /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  return <>{children}</>
}

/** Admin-only routes. Guests go to /admin/login, customers to the storefront. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />
  if (user.role !== 'admin') return <Navigate to="/" replace />
  return <>{children}</>
}
