import { SearchX } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CategoryRail } from '../components/catalog/CategoryRail'
import { ProductGrid } from '../components/product/ProductGrid'
import { EmptyState } from '../components/ui/EmptyState'
import { filterProducts, isSortKey, sortLabels, sortProducts, type SortKey } from '../domain/catalog'
import { useTitle } from '../hooks/useTitle'
import { useCatalog } from '../store/CatalogProvider'
import { NotFoundPage } from './NotFoundPage'

export function CatalogPage() {
  const { slug } = useParams()
  const { categories, products } = useCatalog()
  const [params, setParams] = useSearchParams()
  const category = categories.find((c) => c.slug === slug)
  useTitle(category?.name ?? 'Katalog')

  if (slug && !category) return <NotFoundPage />

  const sortParam = params.get('saralash')
  const sort: SortKey = isSortKey(sortParam) ? sortParam : 'popular'
  const onlyAvailable = params.get('mavjud') === '1'
  const onlyDiscounted = params.get('chegirma') === '1'
  const result = sortProducts(filterProducts(products, { categoryId: category?.id, onlyAvailable, onlyDiscounted }), sort)
  const counts: Record<string, number> = {}
  for (const p of products) counts[p.categoryId] = (counts[p.categoryId] ?? 0) + 1
  const query = params.toString() ? `?${params}` : ''

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value === null) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  return (
    <div className="shell">
      <h1 className="text-4xl text-berry-900 sm:text-6xl">{category?.name ?? 'Katalog'}</h1>
      <p className="mt-2 text-muted">{category?.description ?? 'Barcha shirinliklar bir joyda'}</p>

      <CategoryRail categories={categories} counts={counts} total={products.length} activeId={category?.id} query={query} />

      <div className="glass mt-3 mb-5 flex flex-wrap items-center gap-2 rounded-[1.75rem] p-2.5">
        <button type="button" className={`chip ${onlyAvailable ? 'chip-active' : ''}`} aria-pressed={onlyAvailable} onClick={() => setParam('mavjud', onlyAvailable ? null : '1')}>
          Faqat mavjud
        </button>
        <button type="button" className={`chip ${onlyDiscounted ? 'chip-active' : ''}`} aria-pressed={onlyDiscounted} onClick={() => setParam('chegirma', onlyDiscounted ? null : '1')}>
          Chegirmada
        </button>
        <label className="ml-auto flex items-center gap-2 text-sm font-medium max-[420px]:w-full">
          <span className="pl-2 text-muted">Saralash</span>
          <select className="field min-h-10! w-auto! rounded-full! py-1.5! max-[420px]:flex-1" value={sort} onChange={(e) => setParam('saralash', e.target.value)}>
            {Object.entries(sortLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      <p className="mb-3 text-sm text-muted" role="status">{result.length} ta mahsulot</p>
      {result.length > 0 ? (
        <ProductGrid products={result} />
      ) : (
        <EmptyState icon={SearchX} title="Mahsulot topilmadi" text="Tanlangan filtrlarga mos shirinlik yoʻq. Filtrlarni olib tashlab koʻring.">
          <Link to="/katalog" className="btn btn-primary">Filtrlarni tozalash</Link>
        </EmptyState>
      )}
    </div>
  )
}
