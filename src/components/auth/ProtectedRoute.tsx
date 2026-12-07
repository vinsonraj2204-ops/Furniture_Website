import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../store/auth'

/** Storefront routes — any authenticated user (customer or admin previewing). Guests go to /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  return <>{children}</>
}

/** Admin-only routes. Guests go to /admin/login, customers to the storefront. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />
  if (user.role !== 'admin') return <Navigate to="/home" replace />
  return <>{children}</>
}
