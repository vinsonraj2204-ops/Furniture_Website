import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  AnimatePresence,
} from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, ArrowLeft, Star, Quote, Sparkles, Leaf, Recycle, Wrench } from 'lucide-react'
import { PRODUCTS, CATEGORIES, type CategoryId } from '../data/products'
import { VALUES, TESTIMONIALS, CATEGORY_TILES } from '../data/content'
import ProductCard from '../components/ProductCard'
import Button from '../components/Button'
import Marquee from '../components/Marquee'
import Reveal from '../components/Reveal'
import SmartImage from '../components/SmartImage'
import CountUp from '../components/CountUp'
import { cn, formatPrice } from '../lib/utils'

gsap.registerPlugin(ScrollTrigger)

const FILTERS: { id: CategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  ...CATEGORIES.map((c) => ({ id: c.id as CategoryId | 'all', label: c.label })),
]

const ease = [0.22, 1, 0.36, 1] as const

export default function Home() {
  return (
    <div>
      <Hero />
      <ValuesMarquee />
      <CategoryTiles />
      <Favourites />
      <StatsStrip />
      <ColourStory />
      <Testimonials />
      <Newsletter />
    </div>
  )
}

/* ---------------- Hero ---------------- */

function Hero() {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 60, damping: 18 })
  const y = useSpring(my, { stiffness: 60, damping: 18 })
  const chairX = useTransform(x, [-1, 1], [-24, 24])
  const chairY = useTransform(y, [-1, 1], [-18, 18])
  const blobX = useTransform(x, [-1, 1], [14, -14])
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const onMove = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1)
    my.set(((e.clientY - r.top) / r.height) * 2 - 1)
  }

  const chair = PRODUCTS[0]

  return (
    <section
      className="relative flex min-h-[100svh] items-center overflow-hidden px-5 pb-16 pt-32 md:px-10 md:pt-36"
      onMouseMove={onMove}
    >
      {/* soft colour blobs */}
      <motion.div style={{ x: blobX }} className="pointer-events-none absolute -right-32 top-10 size-[34rem] rounded-full bg-blush/40 blur-3xl" />
      <motion.div style={{ y: chairY }} className="pointer-events-none absolute -left-40 bottom-0 size-[28rem] rounded-full bg-mint/30 blur-3xl" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          {/* orchestrated intro */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/60 px-4 py-1.5 text-sm font-medium"
          >
            <Sparkles size={14} className="text-coral" /> New season — the slow home edit is here
          </motion.p>

          <h1 className="text-[13vw] font-black leading-[0.92] tracking-[-0.04em] sm:text-7xl lg:text-[5.6rem] xl:text-[6.5rem]">
            {['Calm objects', 'for slow homes'].map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.45 + i * 0.12, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.85, ease }}
            className="mt-6 max-w-md text-lg text-ink/65"
          >
            Furniture and ceramics from small workshops, made to be kept — not replaced. Free shipping over ₹150, repairs for life.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1, ease }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <Link to="/shop">
              <Button className="px-8 py-4 text-base">Shop the collection</Button>
            </Link>
            <Link to="/product/p09">
              <Button variant="outline" className="px-8 py-4 text-base">See a favourite</Button>
            </Link>
          </motion.div>

          {/* avatar stack + rating */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="mt-10 flex items-center gap-4"
          >
            <div className="flex -space-x-3">
              {[
                { i: 'MO', c: '#ff5a3c' },
                { i: 'TI', c: '#4a3aff' },
                { i: 'PR', c: '#3ddba7' },
                { i: 'DW', c: '#ffc93c' },
              ].map((a) => (
                <span key={a.i} className="grid size-10 place-items-center rounded-full border-2 border-cream text-xs font-bold text-white" style={{ background: a.c }}>
                  {a.i}
                </span>
              ))}
              <span className="grid size-10 place-items-center rounded-full border-2 border-cream bg-ink text-[10px] font-bold text-cream">12k</span>
            </div>
            <div>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} className="fill-sunny text-sunny" />
                ))}
                <span className="ml-1 text-sm font-bold">4.9</span>
              </div>
              <p className="text-sm text-ink/55">from 8,400+ happy slow-home makers</p>
            </div>
          </motion.div>
        </div>

        {/* floating product */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: 6 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 0.7, ease }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
          style={reduced ? undefined : { x: chairX, y: chairY }}
        >
          <div className="animate-floaty">
            <Link to={`/product/${chair.id}`} className="block" data-cursor="view" aria-label={`${chair.name} — view product`}>
              <div className="relative overflow-hidden rounded-[2.5rem] shadow-[0_40px_80px_-30px_rgba(22,19,15,0.4)]" style={{ background: '#ffd9e8' }}>
                <SmartImage src={chair.images[0]} alt={`${chair.name} — ${chair.blurb}`} width={900} height={1100} className="aspect-[4/5] w-full object-cover" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-full bg-white/85 px-5 py-3 backdrop-blur">
                  <div>
                    <p className="text-sm font-bold">{chair.name}</p>
                    <p className="text-xs text-ink/55">Bestseller · {chair.rating} ★</p>
                  </div>
                  <span className="rounded-full bg-ink px-4 py-1.5 text-sm font-bold text-cream">{formatPrice(chair.price)}</span>
                </div>
              </div>
            </Link>
          </div>
          {/* floating badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: [0, -10, 0] }}
            transition={{ opacity: { delay: 1.4, duration: 0.6 }, y: { repeat: Infinity, duration: 4, ease: 'easeInOut' } }}
            className="absolute -left-4 top-8 rounded-2xl bg-sunny px-4 py-2.5 text-sm font-bold shadow-lg md:-left-10"
          >
            Free shipping ₹150+
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: [0, 10, 0] }}
            transition={{ opacity: { delay: 1.6, duration: 0.6 }, y: { repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 } }}
            className="absolute -right-3 bottom-24 rounded-2xl bg-mint px-4 py-2.5 text-sm font-bold text-ink shadow-lg md:-right-8"
          >
            Repairs for life
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

/* ---------------- Values marquee ---------------- */

function ValuesMarquee() {
  return (
    <section className="relative z-10 -rotate-1 border-y-2 border-ink bg-indigo py-4 text-cream">
      <Marquee items={VALUES} itemClassName="text-lg font-bold tracking-tight md:text-xl" speed={30} />
    </section>
  )
}

/* ---------------- Category tiles ---------------- */

function CategoryTiles() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold text-coral">Shop by room energy</p>
          <h2 className="text-4xl font-black tracking-tight md:text-6xl">Five ways to slow down</h2>
        </div>
        <Link to="/shop" className="group flex items-center gap-1.5 font-semibold text-ink/70 transition-colors hover:text-coral" data-cursor>
          View everything <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </Reveal>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4">
        {CATEGORIES.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.06} className={cn(i === 0 && 'col-span-2 md:col-span-1')}>
            <Link
              to={`/shop?cat=${c.id}`}
              className="group relative flex h-56 flex-col justify-between overflow-hidden rounded-card p-5 transition-all duration-500 hover:h-64 md:h-72 md:hover:h-80"
              style={{ background: c.tile }}
              data-cursor
            >
              <span className="grid size-11 place-items-center rounded-full bg-white/70 text-lg font-black backdrop-blur transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                {c.label[0]}
              </span>
              <div>
                <p className="text-2xl font-black tracking-tight transition-transform duration-500 group-hover:-translate-y-1 md:text-3xl">{c.label}</p>
                <p className="mt-1 max-w-[10rem] text-sm font-medium opacity-70">{CATEGORY_TILES[i].blurb}</p>
                <p className="mt-2 inline-flex items-center gap-1 text-sm font-bold opacity-0 transition-all duration-300 group-hover:opacity-100">
                  Explore <ArrowRight size={14} />
                </p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------------- Favourites grid ---------------- */

function Favourites() {
  const [filter, setFilter] = useState<CategoryId | 'all'>('all')
  const favourites = useMemo(() => PRODUCTS.filter((p) => p.isBestseller || p.isNew).slice(0, 8), [])
  const shown = filter === 'all' ? favourites : favourites.filter((p) => p.category === filter)

  return (
    <section className="bg-sunny/25 py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-2 text-sm font-semibold text-coral">Crowd favourites</p>
            <h2 className="text-4xl font-black tracking-tight md:text-6xl">This week's favourites</h2>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter favourites">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300',
                  filter === f.id ? 'bg-ink text-cream shadow-lg' : 'bg-white/70 text-ink/70 hover:bg-white hover:text-ink',
                )}
                data-cursor
              >
                {f.label}
              </button>
            ))}
          </div>
        </Reveal>

        <motion.div layout className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {shown.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}

/* ---------------- Pinned colour story ---------------- */

const STORY_COLOURS = [
  { bg: '#ff5a3c', fg: '#fff', label: 'Coral', blurb: 'Warm, a little brave, impossible to ignore.' },
  { bg: '#4a3aff', fg: '#fff', label: 'Indigo', blurb: 'Deep and calm — the colour of a Sunday night in.' },
  { bg: '#ffc93c', fg: '#16130f', label: 'Sunny', blurb: 'For rooms that face north and need cheering up.' },
  { bg: '#3ddba7', fg: '#16130f', label: 'Mint', blurb: 'Fresh without being cold.' },
  { bg: '#ff9ec4', fg: '#16130f', label: 'Blush', blurb: 'Soft, but never shy.' },
]

function ColourStory() {
  const sectionRef = useRef<HTMLElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const product = PRODUCTS.find((p) => p.id === 'p05')!

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=300%',
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
        },
      })
      STORY_COLOURS.forEach((c, i) => {
        tl.to(bgRef.current, { backgroundColor: c.bg, duration: 1 }, i)
        tl.call(() => setIdx(i), [], i + 0.5)
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  const current = STORY_COLOURS[idx]

  return (
    <section ref={sectionRef} className="relative h-screen overflow-hidden">
      <div ref={bgRef} className="absolute inset-0" style={{ backgroundColor: STORY_COLOURS[0].bg }} />
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col items-center justify-center px-5 text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] opacity-80" style={{ color: current.fg }}>
          One product, five moods
        </p>
        <div className="grid w-full items-center gap-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <h2 className="text-5xl font-black tracking-tight md:text-7xl" style={{ color: current.fg }}>
                The Orbit pendant,
                <br />
                in {current.label.toLowerCase()}.
              </h2>
              <p className="mx-auto mt-5 max-w-md text-lg opacity-85" style={{ color: current.fg }}>
                {current.blurb} Same light, different personality — pick the one that feels like your room.
              </p>
              <div className="mt-8 flex justify-center gap-2">
                {product.colours.map((c, i) => (
                  <span
                    key={c.name}
                    className={cn('size-4 rounded-full border-2 transition-all', i === idx && 'scale-125 border-white')}
                    style={{ background: c.hex, borderColor: current.fg === '#fff' ? '#fff' : '#16130f' }}
                  />
                ))}
              </div>
              <Link to={`/product/${product.id}`} className="mt-8 inline-block">
                <Button variant="outline" className="border-current !bg-transparent px-7 py-3.5" >
                  <span style={{ color: current.fg }}>Shop the Orbit</span>
                </Button>
              </Link>
            </motion.div>
          </div>
          <div className="order-1 lg:order-2">
            <motion.div
              key={idx}
              initial={{ scale: 0.92, rotate: -3 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="mx-auto w-56 overflow-hidden rounded-[2rem] shadow-2xl md:w-72"
              style={{ background: product.colours[idx % product.colours.length].hex }}
            >
              <SmartImage src={product.images[0]} alt={`${product.name} in ${product.colours[idx % product.colours.length].name}`} width={600} height={700} className="aspect-[5/6] w-full object-cover" />
            </motion.div>
          </div>
        </div>
        {/* progress dots */}
        <div className="absolute bottom-8 flex gap-2">
          {STORY_COLOURS.map((_, i) => (
            <span key={i} className={cn('h-1.5 rounded-full transition-all duration-300', i === idx ? 'w-8 bg-current' : 'w-1.5 bg-current opacity-40')} style={{ color: current.fg }} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Testimonials ---------------- */

function Testimonials() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const t = TESTIMONIALS[i]
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setI((v) => (v + 1) % TESTIMONIALS.length), 6000)
    return () => clearInterval(id)
  }, [paused])

  return (
    <section className="mx-auto max-w-5xl px-5 py-24 md:px-8" ref={ref}>
      <Reveal className="mb-10 text-center">
        <p className="mb-2 text-sm font-semibold text-coral">Word of mouth</p>
        <h2 className="text-4xl font-black tracking-tight md:text-6xl">People keep them.</h2>
      </Reveal>

      <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <Quote size={48} className="mx-auto mb-6 text-sunny" />
        <div className="relative min-h-[220px] md:min-h-[180px]">
          <AnimatePresence mode="wait">
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.45, ease }}
              className="text-center"
            >
              <blockquote className="mx-auto max-w-3xl text-xl font-medium leading-relaxed tracking-tight md:text-2xl">
                "{t.quote}"
              </blockquote>
              <figcaption className="mt-8 flex items-center justify-center gap-3">
                <span className="grid size-11 place-items-center rounded-full text-sm font-bold text-white" style={{ background: t.colour }}>
                  {t.initials}
                </span>
                <span className="text-left">
                  <span className="block font-bold">{t.name}</span>
                  <span className="block text-sm text-ink/55">{t.role}</span>
                </span>
                <span className="ml-3 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} size={13} className={cn('fill-sunny text-sunny', s >= t.rating && 'fill-ink/10 text-ink/10')} />
                  ))}
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button onClick={() => setI((i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)} className="grid size-11 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-cream" aria-label="Previous testimonial" data-cursor>
            <ArrowLeft size={16} />
          </button>
          <div className="flex gap-1.5">
            {TESTIMONIALS.map((_, d) => (
              <button
                key={d}
                onClick={() => setI(d)}
                aria-label={`Go to testimonial ${d + 1}`}
                className={cn('h-2 rounded-full transition-all duration-300', d === i ? 'w-7 bg-ink' : 'w-2 bg-ink/25 hover:bg-ink/50')}
                data-cursor
              />
            ))}
          </div>
          <button onClick={() => setI((i + 1) % TESTIMONIALS.length)} className="grid size-11 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-cream" aria-label="Next testimonial" data-cursor>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Newsletter ---------------- */

function Newsletter() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError('That email looks a little off — mind checking it?')
      return
    }
    setError('')
    setDone(true)
  }

  return (
    <section className="relative overflow-hidden bg-coral px-5 py-24 text-white md:px-8">
      <div className="pointer-events-none absolute -right-20 -top-20 size-96 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 size-96 rounded-full bg-ink/10 blur-2xl" />
      <Reveal className="relative mx-auto max-w-3xl text-center">
        <h2 className="text-4xl font-black tracking-tight md:text-6xl">Get the slow-post.</h2>
        <p className="mx-auto mt-4 max-w-md text-lg text-white/85">
          One email a month: new pieces, maker stories, and first dibs on restocks. No spam, we promise — we're too busy building furniture.
        </p>
        {done ? (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto mt-8 max-w-md rounded-card bg-white/15 p-6 backdrop-blur">
            <p className="text-xl font-bold">You're on the list.</p>
            <p className="mt-1 text-white/85">First letter arrives Sunday. Welcome to the nook.</p>
          </motion.div>
        ) : (
          <form onSubmit={submit} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row" noValidate>
            <label htmlFor="news-email" className="sr-only">Email address</label>
            <input
              id="news-email"
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError('') }}
              placeholder="you@example.com"
              className="h-14 flex-1 rounded-full border-2 border-white/30 bg-white/15 px-6 text-white placeholder-white/60 backdrop-blur transition-colors focus:border-white focus:bg-white/25 focus:outline-none"
              aria-invalid={!!error}
              aria-describedby={error ? 'news-error' : undefined}
            />
            <Button type="submit" variant="dark" className="h-14 px-8">Sign me up</Button>
          </form>
        )}
        {error && <p id="news-error" className="mt-3 text-sm font-semibold text-white">{error}</p>}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm font-semibold text-white/80">
          <span className="flex items-center gap-2"><Leaf size={16} /> Carbon-neutral shipping</span>
          <span className="flex items-center gap-2"><Recycle size={16} /> Recycled materials</span>
          <span className="flex items-center gap-2"><Wrench size={16} /> Free repairs, forever</span>
        </div>
      </Reveal>
    </section>
  )
}

/* ---------------- Stats strip (small) ---------------- */

export function StatsStrip() {
  return (
    <section className="border-b border-ink/8 bg-cream py-12">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 text-center md:grid-cols-4 md:px-8">
        {[
          { v: 12400, label: 'Homes furnished', suffix: '+' },
          { v: 49, label: 'Average rating', suffix: '', dec: true },
          { v: 38, label: 'Partner workshops', suffix: '' },
          { v: 60, label: 'Day returns', suffix: '-day' },
        ].map((s) => (
          <div key={s.label}>
            <p className="text-4xl font-black tracking-tight md:text-5xl">
              {s.dec ? '4.9' : <><CountUp to={s.v} />{s.suffix}</>}
            </p>
            <p className="mt-1 text-sm text-ink/55">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
