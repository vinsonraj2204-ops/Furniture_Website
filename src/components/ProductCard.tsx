import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Star } from 'lucide-react'
import { useState } from 'react'
import type { Product } from '../data/products'
import { CATEGORY_LABEL, CATEGORIES } from '../data/products'
import { useCart } from '../store/cart'
import { formatPrice } from '../lib/utils'
import SmartImage from './SmartImage'
import { cn } from '../lib/utils'

const catTile = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.tile]))

interface Props {
  product: Product
  layout?: 'grid' | 'list'
}

export default function ProductCard({ product, layout = 'grid' }: Props) {
  const [hover, setHover] = useState(false)
  const [previewColour, setPreviewColour] = useState<string | null>(null)
  const { addItem, openCart } = useCart()
  const tile = catTile[product.category] ?? '#eee'

  if (layout === 'list') {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="group flex gap-5 rounded-card border border-ink/8 bg-white/60 p-4"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => { setHover(false); setPreviewColour(null) }}
        data-cursor="view"
      >
        <Link to={`/product/${product.id}`} className="relative block w-40 shrink-0 overflow-hidden rounded-2xl sm:w-52" aria-label={product.name}>
          <SmartImage src={hover ? product.images[1] : product.images[0]} alt={`${product.name} — ${hover ? 'alternate view' : 'front view'}`} width={400} height={400} className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: tile }}>{CATEGORY_LABEL[product.category]}</span>
              {product.isNew && <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-ink">New</span>}
            </div>
            <Link to={`/product/${product.id}`} className="mt-2 block">
              <h3 className="truncate text-lg font-bold tracking-tight group-hover:underline">{product.name}</h3>
            </Link>
            <p className="mt-1 line-clamp-2 text-sm text-ink/60">{product.blurb}</p>
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="text-lg font-extrabold">{formatPrice(product.price)}</p>
              <p className="flex items-center gap-1 text-xs text-ink/60"><Star size={12} className="fill-sunny text-sunny" /> {product.rating} ({product.reviews})</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1 sm:flex">
                {product.colours.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setPreviewColour(c.hex)}
                    className={cn('size-5 rounded-full border border-ink/15 transition-transform hover:scale-110', previewColour === c.hex && 'ring-2 ring-ink ring-offset-2')}
                    style={{ background: c.hex }}
                    aria-label={`Preview ${c.name}`}
                    title={c.name}
                    data-cursor
                  />
                ))}
              </div>
              <motion.button
                onClick={() => { addItem(product); openCart() }}
                whileTap={{ scale: 0.9 }}
                className="grid size-11 place-items-center rounded-full bg-ink text-cream transition-colors hover:bg-coral"
                aria-label={`Add ${product.name} to bag`}
                data-cursor
              >
                <Plus size={18} />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.article>
    )
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setPreviewColour(null) }}
      data-cursor="view"
    >
      <Link
        to={`/product/${product.id}`}
        className="relative block aspect-[4/5] overflow-hidden rounded-card"
        style={{ background: previewColour ?? tile }}
        aria-label={product.name}
      >
        <SmartImage
          src={hover ? product.images[1] : product.images[0]}
          alt={`${product.name} — ${hover ? 'alternate view' : 'front view'}`}
          width={640}
          height={800}
          className="absolute inset-0 h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-semibold backdrop-blur">{CATEGORY_LABEL[product.category]}</span>
          {product.isNew && <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-ink">New</span>}
        </div>
        {product.compareAt && (
          <span className="absolute right-3 top-3 rounded-full bg-coral px-3 py-1 text-xs font-bold text-white">
            −{Math.round((1 - product.price / product.compareAt) * 100)}%
          </span>
        )}

        {/* quick-add slides up on hover */}
        <motion.button
          initial={false}
          animate={{ y: hover ? 0 : '110%', opacity: hover ? 1 : 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          onClick={(e) => { e.preventDefault(); addItem(product); openCart() }}
          className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full bg-ink py-3 text-sm font-semibold text-cream transition-colors hover:bg-coral"
          aria-label={`Quick add ${product.name} to bag`}
          data-cursor
        >
          <Plus size={16} /> Add to bag — {formatPrice(product.price)}
        </motion.button>
      </Link>

      <div className="mt-3 flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <Link to={`/product/${product.id}`} className="block">
            <h3 className="truncate font-bold tracking-tight transition-colors group-hover:text-coral">{product.name}</h3>
          </Link>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-ink/60">
            <Star size={13} className="fill-sunny text-sunny" />
            {product.rating}
            <span className="text-ink/40">· {product.reviews} reviews</span>
          </p>
        </div>
        <div className="text-right">
          <p className="font-extrabold">{formatPrice(product.price)}</p>
          {product.compareAt && <p className="text-sm text-ink/40 line-through">{formatPrice(product.compareAt)}</p>}
        </div>
      </div>

      {/* colour dots */}
      <div className="mt-2 flex gap-1.5 px-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        {product.colours.map((c) => (
          <button
            key={c.name}
            onClick={() => setPreviewColour(previewColour === c.hex ? null : c.hex)}
            className={cn('size-4 rounded-full border border-ink/15 transition-transform hover:scale-125', previewColour === c.hex && 'ring-2 ring-ink ring-offset-1')}
            style={{ background: c.hex }}
            aria-label={`Preview ${product.name} in ${c.name}`}
            title={c.name}
            data-cursor
          />
        ))}
      </div>
    </motion.article>
  )
}
