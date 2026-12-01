import { Heart } from 'lucide-react'
import type { Product } from '../../domain/types'
import { useUser } from '../../store/UserProvider'

export function FavoriteButton({ product, className = '' }: { product: Product; className?: string }) {
  const { favorites, toggleFavorite } = useUser()
  const active = favorites.includes(product.id)
  return (
    <button
      type="button"
      className={`icon-btn glass-strong text-berry-600 ${className}`}
      aria-pressed={active}
      aria-label={`${product.name}: sevimlilarga qoʻshish`}
      onClick={() => toggleFavorite(product.id)}
    >
      <Heart key={String(active)} size={19} aria-hidden className={active ? 'bump fill-berry-600' : ''} />
    </button>
  )
}
