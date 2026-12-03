import { ChevronRight, Phone, Send, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AvailabilityBadge } from '../components/product/AvailabilityBadge'
import { FavoriteButton } from '../components/product/FavoriteButton'
import { ProductGrid } from '../components/product/ProductGrid'
import { useAddToCart } from '../components/product/useAddToCart'
import { Photo } from '../components/ui/Photo'
import { Price } from '../components/ui/Price'
import { QuantityStepper } from '../components/ui/QuantityStepper'
import { SectionHeader } from '../components/ui/SectionHeader'
import { defaultSelection, isAvailable, resolveSelection, sortProducts } from '../domain/catalog'
import type { Product } from '../domain/types'
import { useTitle } from '../hooks/useTitle'
import { formatPrice } from '../lib/format'
import { analytics } from '../services/analytics'
import { useCart } from '../store/CartProvider'
import { useCatalog } from '../store/CatalogProvider'
import { useSite } from '../store/SiteProvider'
import { NotFoundPage } from './NotFoundPage'

function ProductView({ product }: { product: Product }) {
  const { products, categoryById } = useCatalog()
  const addToCart = useAddToCart()
  const { room } = useCart()
  const { features, brand } = useSite().site
  useEffect(() => analytics.view(product.id, product.categoryId), [product.id, product.categoryId])
  const [selection, setSelection] = useState(() => defaultSelection(product))
  const [wanted, setQuantity] = useState(1)
  const left = room(product)
  const quantity = Math.min(wanted, Math.max(1, left))
  const [image, setImage] = useState(product.images[0] ?? '')
  const category = categoryById(product.categoryId)
  const available = isAvailable(product)
  const { price } = resolveSelection(product, selection)
  const oldPrice = product.oldPrice === undefined ? undefined : product.oldPrice + (price - product.price)
  const related = sortProducts(products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id), 'popular').slice(0, 4)

  return (
    <div className="shell">
      <nav aria-label="Yoʻl" className="mb-4 flex items-center gap-1 text-sm text-muted">
        <Link to="/katalog" className="hover:text-berry-600">Katalog</Link>
        {category && (
          <>
            <ChevronRight size={14} aria-hidden />
            <Link to={`/katalog/${category.slug}`} className="hover:text-berry-600">{category.name}</Link>
          </>
        )}
      </nav>

      <div className="grid items-start gap-6 min-[900px]:grid-cols-2 min-[900px]:gap-10">
        <div className="relative min-[900px]:sticky min-[900px]:top-24">
          <Photo src={image} alt={product.name} priority sizes="(min-width: 900px) 580px, 92vw" className="aspect-square rounded-[2.5rem] border-[6px] border-white/70 shadow-2xl shadow-berry-900/15" />
          {features.favorites && <FavoriteButton product={product} className="absolute! top-5 right-5 size-12!" />}
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((src, i) => (
                <button key={src} type="button" aria-label={`${i + 1}-surat`} aria-pressed={src === image} onClick={() => setImage(src)} className="rounded-2xl border-2 border-transparent aria-pressed:border-berry-600">
                  <Photo src={src} alt="" sizes="80px" className="size-18 rounded-[0.85rem]" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-4xl text-berry-900 sm:text-5xl">{product.name}</h1>
          <AvailabilityBadge product={product} className="mt-3 text-sm!" />
          <Price value={price} old={oldPrice} className="mt-4 text-3xl" />
          <p className="mt-5 max-w-prose leading-relaxed">{product.description}</p>

          {product.options.map((option) => (
            <fieldset key={option.id} className="mt-6">
              <legend className="mb-2 text-sm font-semibold">{option.name}</legend>
              <div className="flex flex-wrap gap-2">
                {option.choices.map((choice) => {
                  const checked = selection[option.id] === choice.id
                  return (
                    <label key={choice.id} className={`chip ${checked ? 'chip-active' : ''}`}>
                      <input type="radio" className="sr-only" name={option.id} checked={checked} onChange={() => setSelection((s) => ({ ...s, [option.id]: choice.id }))} />
                      {choice.label}
                    </label>
                  )
                })}
              </div>
            </fieldset>
          ))}

          {features.cart ? (
          <div className="buybar glass-strong flex items-center gap-2 min-[900px]:mt-7!">
            {available && left > 0 && <QuantityStepper label="Mahsulot soni" value={quantity} max={left} onChange={setQuantity} />}
            <button type="button" className="btn btn-primary min-w-0 flex-1 px-3!" disabled={!available || left <= 0} onClick={() => addToCart(product, quantity, selection)}>
              <ShoppingBag size={18} aria-hidden className="shrink-0 max-[380px]:hidden" />
              <span>
                {!available ? 'Hozircha mavjud emas' : left <= 0 ? 'Hammasi savatchada' : 'Savatchaga'}
                {available && left > 0 && <span className="block text-xs font-medium opacity-85">{formatPrice(price * quantity)}</span>}
              </span>
            </button>
          </div>
          ) : (
            (brand.phone || brand.telegram) && (
              <div className="mt-7 flex flex-wrap gap-3">
                {brand.phone && (
                  <a className="btn btn-primary" href={`tel:${brand.phone.replace(/[^\d+]/g, '')}`}>
                    <Phone size={18} aria-hidden />
                    Qoʻngʻiroq qilish
                  </a>
                )}
                {brand.telegram && (
                  <a className="btn btn-glass" href={`https://t.me/${brand.telegram.trim().replace(/^@/, '')}`} target="_blank" rel="noreferrer">
                    <Send size={18} aria-hidden />
                    Telegram
                  </a>
                )}
              </div>
            )
          )}

          {product.attributes.length > 0 && (
            <dl className="card mt-7 divide-y divide-berry-100 px-5 py-1">
              {product.attributes.map((a) => (
                <div key={a.label} className="flex justify-between gap-5 py-3 text-sm">
                  <dt className="shrink-0 text-muted">{a.label}</dt>
                  <dd className="text-right font-medium">{a.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {related.length > 0 && category && (
        <section className="mt-16">
          <SectionHeader title="Yana shu toifadan" link={{ to: `/katalog/${category.slug}`, label: 'Hammasi' }} />
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}

export function ProductPage() {
  const { slug } = useParams()
  const { products } = useCatalog()
  const product = products.find((p) => p.slug === slug)
  useTitle(product?.name)
  return product ? <ProductView key={product.id} product={product} /> : <NotFoundPage />
}
