import { CakeSlice } from 'lucide-react'
import { useState } from 'react'
import { imageSrcSet, imageUrl } from '../../lib/format'

interface PhotoProps {
  src: string
  alt: string
  sizes: string
  className?: string
  priority?: boolean
}

/** Moslashuvchan rasm; yuklanmasa pastel oʻrinbosar koʻrsatiladi. */
export function Photo({ src, alt, sizes, className = '', priority = false }: PhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const failed = !src || failedSrc === src

  return (
    <div className={`relative overflow-hidden bg-linear-to-br from-berry-100 via-cream to-berry-200 ${className}`}>
      <span className="absolute inset-0 grid place-items-center text-berry-300" aria-hidden>
        <CakeSlice className="size-1/4 max-h-16 max-w-16" strokeWidth={1.25} />
      </span>
      {failed ? (
        alt && <span className="sr-only">{alt}</span>
      ) : (
        <img
          src={imageUrl(src, 800)}
          srcSet={imageSrcSet(src, [320, 480, 800, 1200])}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="relative size-full object-cover"
        />
      )}
    </div>
  )
}
