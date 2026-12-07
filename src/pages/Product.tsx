import { useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Star, Minus, Plus, ShoppingBag, Heart, Truck, RefreshCcw, ShieldCheck, ChevronRight } from 'lucide-react'
import { getProduct, relatedProducts, CATEGORY_LABEL } from '../data/products'
import { useCart } from '../store/cart'
import ProductCard from '../components/ProductCard'
import SmartImage from '../components/SmartImage'
import Button from '../components/Button'
import { cn, formatPrice } from '../lib/utils'
import NotFound from './NotFound'

export default function Product() {
  const { id } = useParams()
  const product = getProduct(id ?? '')

  if (!product) return <NotFound />

  return <ProductInner key={product.id} productId={product.id} />
}

function ProductInner({ productId }: { productId: string }) {
  const product = getProduct(productId)!
  const [colourIdx, setColourIdx] = useState(0)
  const [qty, setQty] = useState(1)
  const [imgIdx, setImgIdx] = useState(0)
  const [tab, setTab] = useState<'details' | 'materials' | 'care'>('details')
  const [wishlisted, setWishlisted] = useState(false)
  const { addItem, openCart } = useCart()
  const galleryRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  const [flyer, setFlyer] = useState<{ x: number; y: number; w: number; h: number; img: string } | null>(null)

  const related = useMemo(() => relatedProducts(product, 4), [product])
  const colour = product.colours[colourIdx]

  const onZoomMove = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
  }

  const addToBag = (e: React.MouseEvent<HTMLButtonElement>) => {
    addItem(product, qty, colour.name)
    // fly-to-cart animation
    const r = e.currentTarget.getBoundingClientRect()
    const badge = document.querySelector<HTMLElement>('[aria-label^="Open bag"]')?.getBoundingClientRect()
    const img = galleryRef.current?.querySelector('img')
    setFlyer({
      x: r.left + r.width / 2 - 40,
      y: r.top + r.height / 2 - 40,
      w: badge ? badge.left + badge.width / 2 - (r.left + r.width / 2) : window.innerWidth - r.right,
      h: badge ? badge.top + badge.height / 2 - (r.top + r.height / 2) : -r.top,
      img: img?.src ?? product.images[0],
    })
    window.setTimeout(openCart, 650)
  }

  const TABS = [
    { id: 'details' as const, label: 'Details' },
    { id: 'materials' as const, label: 'Materials' },
    { id: 'care' as const, label: 'Care' },
  ]

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 md:px-8 md:pt-32">
      {/* breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-ink/50" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-ink">Shop</Link>
        <span>/</span>
        <Link to={`/shop?cat=${product.category}`} className="hover:text-ink">{CATEGORY_LABEL[product.category]}</Link>
        <span>/</span>
        <span className="font-semibold text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* gallery */}
        <div>
          <div
            ref={galleryRef}
            className="relative aspect-[4/5] overflow-hidden rounded-card"
            style={{ background: colour.hex }}
            onMouseMove={onZoomMove}
            onMouseLeave={() => setZoom(null)}
            onTouchStart={() => setZoom(null)}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={imgIdx}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0"
              >
                <SmartImage
                  src={product.images[imgIdx]}
                  alt={`${product.name} — view ${imgIdx + 1} in ${colour.name}`}
                  width={1000}
                  height={1250}
                  className="h-full w-full object-cover"
                  style={zoom ? { transform: 'scale(1.8)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : { transform: 'scale(1)', transformOrigin: 'center' }}
                />
              </motion.div>
            </AnimatePresence>
            {/* colour tint overlay — recolours the tile */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-10"
              style={{ background: colour.hex, mixBlendMode: 'multiply' }}
              initial={false}
              animate={{ opacity: 0.28 }}
              transition={{ duration: 0.5 }}
            />
            <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
              {[0, 1].map((i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  aria-label={`Show image ${i + 1}`}
                  className={cn('size-2.5 rounded-full transition-all', imgIdx === i ? 'w-7 bg-white' : 'bg-white/50 hover:bg-white/80')}
                  data-cursor
                />
              ))}
            </div>
            <button
              onClick={() => setImgIdx((imgIdx + 1) % 2)}
              className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/80 backdrop-blur transition-colors hover:bg-white"
              aria-label="Next image"
              data-cursor
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {product.images.map((src, i) => (
              <button
                key={i}
                onClick={() => setImgIdx(i)}
                className={cn('relative overflow-hidden rounded-2xl border-2 transition-colors', imgIdx === i ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100')}
                aria-label={`View image ${i + 1}`}
                aria-current={imgIdx === i}
                data-cursor
              >
                <SmartImage src={src} alt={`${product.name} thumbnail ${i + 1}`} width={400} height={300} className="aspect-[4/3] w-full object-cover" />
                <span className="pointer-events-none absolute inset-0 transition-colors duration-500" style={{ background: colour.hex, mixBlendMode: 'multiply', opacity: 0.25 }} />
              </button>
            ))}
          </div>
        </div>

        {/* buy panel */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex items-center gap-2">
            <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: colour.hex }}>{CATEGORY_LABEL[product.category]}</span>
            {product.isNew && <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold">New</span>}
            {product.isBestseller && <span className="rounded-full bg-sunny px-3 py-1 text-xs font-bold">Bestseller</span>}
          </div>

          <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex items-center gap-1 font-bold"><Star size={16} className="fill-sunny text-sunny" /> {product.rating}</span>
            <span className="text-ink/50">· {product.reviews} reviews</span>
            <button onClick={() => setWishlisted((v) => !v)} className={cn('ml-auto grid size-10 place-items-center rounded-full border transition-colors', wishlisted ? 'border-coral bg-coral/10 text-coral' : 'border-ink/15 hover:border-coral hover:text-coral')} aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wishlisted} data-cursor>
              <Heart size={17} className={wishlisted ? 'fill-coral' : ''} />
            </button>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-black">{formatPrice(product.price)}</span>
            {product.compareAt && <span className="text-lg text-ink/40 line-through">{formatPrice(product.compareAt)}</span>}
          </div>
          <p className="mt-4 text-ink/65">{product.blurb}</p>

          {/* colour swatches — recolour tile */}
          <div className="mt-7">
            <p className="mb-2.5 text-sm font-semibold">Colour — <span className="font-normal text-ink/60">{colour.name}</span></p>
            <div className="flex gap-3">
              {product.colours.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => setColourIdx(i)}
                  aria-label={`${product.name} in ${c.name}`}
                  aria-pressed={i === colourIdx}
                  className={cn('relative size-11 rounded-full border-2 transition-all duration-300', i === colourIdx ? 'scale-110 border-ink' : 'border-ink/15 hover:scale-105 hover:border-ink/40')}
                  style={{ background: c.hex }}
                  data-cursor
                >
                  {i === colourIdx && <span className="absolute inset-0 m-auto size-2.5 rounded-full bg-white shadow" />}
                </button>
              ))}
            </div>
          </div>

          {/* quantity + add */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full border border-ink/15" role="group" aria-label="Quantity">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-12 place-items-center rounded-full transition-colors hover:bg-ink/5" aria-label="Decrease quantity" data-cursor>
                <Minus size={16} />
              </button>
              <span className="w-10 text-center text-lg font-bold" aria-live="polite">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(10, q + 1))} className="grid size-12 place-items-center rounded-full transition-colors hover:bg-ink/5" aria-label="Increase quantity" data-cursor>
                <Plus size={16} />
              </button>
            </div>
            <Button onClick={addToBag} className="flex-1 px-8 py-4 text-base">
              <ShoppingBag size={18} /> Add to bag — {formatPrice(product.price * qty)}
            </Button>
          </div>

          {/* trust badges */}
          <div className="mt-8 grid grid-cols-3 gap-3 text-center">
            {[
              { icon: Truck, label: 'Free ship ₹150+' },
              { icon: RefreshCcw, label: '60-day returns' },
              { icon: ShieldCheck, label: '2-year warranty' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="rounded-2xl bg-white/60 px-2 py-3">
                <Icon size={18} className="mx-auto text-coral" />
                <p className="mt-1.5 text-xs font-semibold text-ink/70">{label}</p>
              </div>
            ))}
          </div>

          {/* tabs */}
          <div className="mt-10">
            <div className="flex gap-1 rounded-full bg-ink/5 p-1" role="tablist" aria-label="Product information">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={cn('relative flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors', tab === t.id ? 'text-cream' : 'text-ink/60 hover:text-ink')}
                  data-cursor
                >
                  {tab === t.id && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <span className="relative z-10">{t.label}</span>
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                role="tabpanel"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="rounded-card border border-ink/8 bg-white/60 p-6"
              >
                {tab === 'details' && <p className="leading-relaxed text-ink/75">{product.details}</p>}
                {tab === 'materials' && (
                  <ul className="space-y-2">
                    {product.materials.map((m) => (
                      <li key={m} className="flex items-center gap-2.5 text-ink/75">
                        <span className="size-1.5 rounded-full" style={{ background: colour.hex }} /> {m}
                      </li>
                    ))}
                  </ul>
                )}
                {tab === 'care' && (
                  <ul className="space-y-2.5">
                    {product.care.map((c) => (
                      <li key={c} className="flex items-start gap-2.5 text-ink/75">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-mint" /> {c}
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* related */}
      <section className="mt-24">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-3xl font-black tracking-tight md:text-4xl">You may also like</h2>
          <Link to={`/shop?cat=${product.category}`} className="text-sm font-semibold text-ink/60 hover:text-coral" data-cursor>
            More {CATEGORY_LABEL[product.category].toLowerCase()} →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {related.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* fly-to-cart animation */}
      <AnimatePresence>
        {flyer && (
          <motion.div
            initial={{ x: flyer.x, y: flyer.y, width: 80, height: 80, opacity: 1, scale: 1, borderRadius: 24 }}
            animate={{ x: flyer.x + flyer.w, y: flyer.y + flyer.h, width: 36, height: 36, opacity: 0.9, scale: 0.4, borderRadius: 999 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.3, 0.8, 0.4, 1] }}
            onAnimationComplete={() => setFlyer(null)}
            className="pointer-events-none fixed left-0 top-0 z-[90] overflow-hidden shadow-xl"
            aria-hidden
          >
            <img src={flyer.img} alt="" className="h-full w-full object-cover" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
