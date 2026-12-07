import { useRef, type ReactNode, type MouseEvent } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { cn } from '../lib/utils'

interface Props {
  children: ReactNode
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void
  variant?: 'primary' | 'dark' | 'outline' | 'ghost' | 'colour'
  colour?: string
  className?: string
  type?: 'button' | 'submit'
  disabled?: boolean
  magnetic?: boolean
}

const base =
  'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-semibold transition-transform duration-200 select-none'

const variants: Record<NonNullable<Props['variant']>, string> = {
  primary: 'bg-coral text-white shadow-[0_10px_30px_-10px_rgba(255,90,60,0.6)]',
  dark: 'bg-ink text-cream',
  outline: 'border-2 border-ink/15 text-ink hover:border-ink/40',
  ghost: 'text-ink hover:bg-ink/5',
  colour: 'text-white',
}

export default function Button({
  children,
  onClick,
  variant = 'primary',
  colour,
  className,
  type = 'button',
  disabled,
  magnetic = true,
}: Props) {
  const ref = useRef<HTMLButtonElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 200, damping: 18 })
  const y = useSpring(my, { stiffness: 200, damping: 18 })
  const fillX = useTransform(x, [-40, 40], [-120, 120])

  const handleMove = (e: MouseEvent) => {
    if (!magnetic || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - (r.left + r.width / 2)) * 0.35)
    my.set((e.clientY - (r.top + r.height / 2)) * 0.35)
  }
  const reset = () => {
    mx.set(0)
    my.set(0)
  }

  const isColour = variant === 'colour'
  const bg = isColour ? colour : undefined

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={magnetic ? { x, y } : undefined}
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: magnetic ? 1.03 : 1.02 }}
      className={cn(base, variants[variant], 'px-6 py-3 text-sm md:px-7 md:py-3.5', className)}
      data-cursor
    >
      {/* colour-fill sweep on hover */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full bg-white/25"
        style={isColour ? { x: fillX, scaleX: 1.4, opacity: 0.5 } : { x: fillX }}
        initial={false}
      />
      <span className="relative z-10 inline-flex items-center gap-2" style={isColour ? { color: '#fff' } : undefined}>
        {children}
      </span>
      {isColour && <span className="absolute inset-0 -z-0 rounded-full" style={{ background: bg }} />}
    </motion.button>
  )
}
