import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Button from './Button'

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-ink text-cream">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 md:px-8 md:pt-24">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-4xl font-black tracking-tight md:text-6xl">NOOK</p>
            <p className="mt-4 max-w-xs text-cream/60">
              Calm objects for slow homes. Furniture and ceramics made by small workshops, built to be repaired not replaced.
            </p>
          </div>
          <FooterCol title="Shop" links={[
            { label: 'All products', to: '/shop' },
            { label: 'Seating', to: '/shop?cat=seating' },
            { label: 'Lighting', to: '/shop?cat=lighting' },
            { label: 'Tables', to: '/shop?cat=tables' },
            { label: 'Textiles', to: '/shop?cat=textiles' },
            { label: 'Ceramics', to: '/shop?cat=ceramics' },
            { label: 'My orders', to: '/my-orders' },
            { label: 'My bag', to: '/cart' },
            { label: 'My profile', to: '/profile' },
          ]} />
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-cream/15 pt-6 text-sm text-cream/50 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} NOOK Studio. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span>Made slowly, shipped carefully.</span>
            <Button variant="ghost" className="!px-3 !py-1.5 text-cream/70 hover:!bg-cream/10" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              Back to top <ArrowUpRight size={14} />
            </Button>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <p className="mb-4 text-sm font-semibold text-cream/50">{title}</p>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="text-cream/80 transition-colors hover:text-sunny" data-cursor>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
