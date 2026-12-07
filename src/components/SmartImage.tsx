import { useState } from 'react'
import { cn } from '../lib/utils'

interface Props extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackClass?: string
  fallbackLabel?: string
}

/** Image with graceful fallback — if the remote image fails, shows a tinted tile. */
export default function SmartImage({ src, alt, className, fallbackClass, fallbackLabel, ...rest }: Props) {
  const [failed, setFailed] = useState(false)

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn('flex items-center justify-center bg-ink/5', className)}
      >
        <span className={cn('text-4xl font-black opacity-20', fallbackClass)}>{fallbackLabel ?? 'N'}</span>
      </div>
    )
  }

  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className={className} {...rest} />
}
