import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { discountPercent, isAvailable } from '../../domain/catalog'
import type { Product } from '../../domain/types'
import { Photo } from '../ui/Photo'
import { Price } from '../ui/Price'
import { AvailabilityBadge } from './AvailabilityBadge'
import { FavoriteButton } from './FavoriteButton'
import { useSite } from '../../store/SiteProvider'
import { useAddToCart } from './useAddToCart'

export function ProductCard({ product }: { product: Product }) {
  const addToCart = useAddToCart()
  const { cart, favorites } = useSite().site.features
  const available = isAvailable(product)
  const discount = discountPercent(product)
  const badge = discount ? `−${discount}%` : product.tags.includes('yangi') ? 'Yangi' : null

  return (
    <article className="card group relative flex h-full min-w-0 flex-col p-1.5 text-ink sm:p-2">
      <div className="relative">
        <Photo
          src={product.images[0] ?? ''}
          alt=""
          sizes="(min-width: 1100px) 280px, (min-width: 768px) 30vw, 46vw"
          className={`aspect-square rounded-[1.4rem] sm:aspect-[4/4.4] ${available ? '' : 'opacity-60 grayscale-50'}`}
        />
        {badge && (
          <span className={`absolute top-2 left-2 rounded-full px-2.5 py-1 text-xs font-bold ${discount ? 'bg-berry-600 text-white' : 'bg-white/90 text-berry-700'}`}>
            {badge}
          </span>
        )}
        {favorites && <FavoriteButton product={product} className="absolute! top-1.5 right-1.5 z-10 size-10!" />}
        {cart && <button
          type="button"
          className="icon-btn absolute! right-1.5 bottom-1.5 z-10 bg-berry-600 text-white shadow-lg shadow-berry-900/30 hover:bg-berry-700 disabled:bg-stone-400"
          disabled={!available}
          aria-label={available ? `${product.name}ni savatchaga qoʻshish` : `${product.name} hozircha mavjud emas`}
          onClick={() => addToCart(product)}
        >
          <Plus size={21} aria-hidden />
        </button>}
      </div>
      <div className="flex flex-1 flex-col px-2 pt-3 pb-2">
        <h3 className="text-[1.02rem] leading-snug sm:text-lg">
          {/* after:inset-0 butun kartani bosiladigan qiladi */}
          <Link to={`/mahsulot/${product.slug}`} className="after:absolute after:inset-0 after:rounded-[1.75rem] group-hover:text-berry-600">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 mb-2 line-clamp-2 text-[0.8rem] leading-relaxed text-muted sm:text-sm">{product.shortDescription}</p>
        <div className="mt-auto">
          <AvailabilityBadge product={product} className="mb-1.5" />
          <Price value={product.price} old={product.oldPrice} className="text-[1.02rem] sm:text-lg" />
        </div>
      </div>
    </article>
  )
}
