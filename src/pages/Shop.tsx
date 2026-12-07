import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X, LayoutGrid, Rows3, SlidersHorizontal } from 'lucide-react'
import { PRODUCTS, CATEGORIES, type CategoryId } from '../data/products'
import ProductCard from '../components/ProductCard'
import { cn } from '../lib/utils'

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'

const SORTS: { id: Sort; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'rating', label: 'Top rated' },
]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const cat = (params.get('cat') as CategoryId | null) ?? 'all'
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [sort, setSort] = useState<Sort>('featured')
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const setCat = (c: string) => {
    const next = new URLSearchParams(params)
    if (c === 'all') next.delete('cat')
    else next.set('cat', c)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      const okCat = cat === 'all' || p.category === cat
      const q = query.trim().toLowerCase()
      const okQ = !q || p.name.toLowerCase().includes(q) || p.blurb.toLowerCase().includes(q) || p.category.includes(q)
      return okCat && okQ
    })
    switch (sort) {
      case 'price-asc': list = [...list].sort((a, b) => a.price - b.price); break
      case 'price-desc': list = [...list].sort((a, b) => b.price - a.price); break
      case 'rating': list = [...list].sort((a, b) => b.rating - a.rating); break
      case 'newest': list = [...list].sort((a, b) => Number(b.isNew ?? false) - Number(a.isNew ?? false)); break
    }
    return list
  }, [cat, query, sort])

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-32 md:px-8 md:pt-36">
      {/* header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-2 text-sm font-semibold text-coral">The full collection</p>
          <h1 className="text-5xl font-black tracking-tight md:text-7xl">Shop everything</h1>
          <p className="mt-3 text-ink/60">{results.length} piece{results.length === 1 ? '' : 's'}{cat !== 'all' ? ` in ${CATEGORIES.find((c) => c.id === cat)?.label}` : ''}</p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          {/* search */}
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pieces…"
              aria-label="Search products"
              className="h-11 w-full rounded-full border border-ink/15 bg-white/70 pl-10 pr-9 text-sm transition-colors focus:border-ink/40 focus:bg-white focus:outline-none sm:w-56"
            />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink" aria-label="Clear search" data-cursor>
                <X size={15} />
              </button>
            )}
          </div>
          {/* sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sort products"
            className="h-11 rounded-full border border-ink/15 bg-white/70 px-4 text-sm font-medium focus:border-ink/40 focus:outline-none"
          >
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          {/* layout toggle */}
          <div className="flex rounded-full border border-ink/15 bg-white/70 p-1" role="group" aria-label="Layout">
            {([['grid', LayoutGrid], ['list', Rows3]] as const).map(([mode, Icon]) => (
              <button
                key={mode}
                onClick={() => setLayout(mode)}
                aria-label={`${mode} view`}
                aria-pressed={layout === mode}
                className={cn('grid size-9 place-items-center rounded-full transition-colors', layout === mode ? 'bg-ink text-cream' : 'text-ink/60 hover:text-ink')}
                data-cursor
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* category chips */}
      <div className="mb-10 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setCat('all')}
          className={cn('flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all', cat === 'all' ? 'bg-ink text-cream' : 'bg-white/70 text-ink/70 hover:bg-white')}
          data-cursor
        >
          <SlidersHorizontal size={14} /> All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={cn('rounded-full px-4 py-2 text-sm font-semibold transition-all', cat === c.id ? 'bg-ink text-cream' : 'bg-white/70 text-ink/70 hover:bg-white')}
            style={cat === c.id ? undefined : { boxShadow: `inset 0 0 0 1.5px ${c.tile}` }}
            data-cursor
          >
            {c.label}
          </button>
        ))}
        <button onClick={() => setFiltersOpen((v) => !v)} className="ml-auto text-sm font-semibold text-ink/50 underline-offset-4 hover:underline lg:hidden" data-cursor>
          {filtersOpen ? 'Hide details' : 'Show details'}
        </button>
      </div>

      {/* results */}
      {results.length === 0 ? (
        <div className="rounded-card border border-dashed border-ink/20 py-24 text-center">
          <p className="text-2xl font-bold">Nothing matches that — yet.</p>
          <p className="mt-2 text-ink/60">Try a different search, or browse the full collection.</p>
          <button onClick={() => { setQuery(''); setCat('all') }} className="mt-6 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream hover:bg-coral" data-cursor>
            Clear filters
          </button>
        </div>
      ) : layout === 'grid' ? (
        <motion.div layout className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {results.map((p) => <ProductCard key={p.id} product={p} layout="grid" />)}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {results.map((p) => <ProductCard key={p.id} product={p} layout="list" />)}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
