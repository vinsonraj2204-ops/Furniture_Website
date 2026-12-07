interface Props {
  items: string[]
  className?: string
  itemClassName?: string
  speed?: number
}

export default function Marquee({ items, className, itemClassName, speed = 28 }: Props) {
  const row = [...items, ...items]
  return (
    <div className={`overflow-hidden ${className ?? ''}`} aria-hidden>
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap" style={{ animationDuration: `${speed}s` }}>
        {row.map((t, i) => (
          <span key={i} className={`flex items-center gap-8 ${itemClassName ?? ''}`}>
            {t}
            <span className="inline-block size-2.5 rounded-full bg-current opacity-60" />
          </span>
        ))}
      </div>
    </div>
  )
}
