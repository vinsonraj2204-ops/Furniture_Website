import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../store/auth'
import { cn } from '../../lib/utils'

export default function LogoutButton({ className, label = 'Sign out', iconOnly = false }: { className?: string; label?: string; iconOnly?: boolean }) {
  const { logout, role } = useAuth()
  const navigate = useNavigate()

  const handle = () => {
    logout()
    navigate(role === 'admin' ? '/admin/login' : '/login', { replace: true })
  }

  if (iconOnly) {
    return (
      <button onClick={handle} className={cn('grid size-10 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-cream', className)} aria-label="Sign out" title="Sign out">
        <LogOut size={16} />
      </button>
    )
  }

  return (
    <button onClick={handle} className={cn('flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold transition-colors hover:bg-ink hover:text-cream', className)}>
      <LogOut size={15} /> {label}
    </button>
  )
}
