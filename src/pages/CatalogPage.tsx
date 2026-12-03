import { Search, SearchX, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CategoryRail } from '../components/catalog/CategoryRail'
import { ProductGrid } from '../components/product/ProductGrid'
import { EmptyState } from '../components/ui/EmptyState'
import { filterProducts, isSortKey, salesCounts, searchByName, sortLabels, sortProducts, type SortKey } from '../domain/catalog'
import { useTitle } from '../hooks/useTitle'
import { analytics } from '../services/analytics'
import { useCatalog } from '../store/CatalogProvider'
import { useUser } from '../store/UserProvider'
import { NotFoundPage } from './NotFoundPage'

export function CatalogPage() {
  const { slug } = useParams()
  const { categories, products } = useCatalog()
  const { orders, recentSearches, rememberSearch, clearSearches } = useUser()
  const [params, setParams] = useSearchParams()
  const urlQuery = params.get('q') ?? ''
  const [text, setText] = useState(urlQuery)
  const input = useRef<HTMLInputElement>(null)
  const category = categories.find((c) => c.slug === slug)
  useTitle(category?.name ?? 'Katalog')

  // Havola yoki orqaga oʻtish orqali ?q= oʻzgarsa, maydon ham yangilanadi.
  useEffect(() => {
    setText((current) => (current.trim() === urlQuery.trim() ? current : urlQuery))
  }, [urlQuery])

  // Statistika va “oxirgi qidiruvlar” — yozish toʻxtagach, har harfda emas.
  useEffect(() => {
    const value = text.trim()
    if (value.length < 2) return
    const timer = window.setTimeout(() => {
      rememberSearch(value)
      analytics.search(value)
    }, 800)
    return () => window.clearTimeout(timer)
  }, [text, rememberSearch])

  if (slug && !category) return <NotFoundPage />

  const sortParam = params.get('saralash')
  const sort: SortKey = isSortKey(sortParam) ? sortParam : 'popular'
  const onlyAvailable = params.get('mavjud') === '1'
  const onlyDiscounted = params.get('chegirma') === '1'
  const hasSales = salesCounts(products, orders).size > 0
  const activeSort: SortKey = sort === 'sold' && !hasSales ? 'popular' : sort
  const searching = text.trim() !== ''
  const result = sortProducts(
    searchByName(filterProducts(products, { categoryId: category?.id, onlyAvailable, onlyDiscounted }), text),
    activeSort,
    orders,
  )
  const counts: Record<string, number> = {}
  for (const p of products) counts[p.categoryId] = (counts[p.categoryId] ?? 0) + 1
  const query = params.toString() ? `?${params}` : ''

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value === null) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }
  const search = (value: string) => {
    setText(value)
    setParam('q', value.trim() ? value : null)
  }

  return (
    <div className="shell">
      <h1 className="text-4xl text-berry-900 sm:text-6xl">{category?.name ?? 'Katalog'}</h1>
      <p className="mt-2 text-muted">{category?.description ?? 'Barcha shirinliklar bir joyda'}</p>

      <form role="search" onSubmit={(e) => { e.preventDefault(); input.current?.blur() }} className="glass mt-5 flex items-center gap-2 rounded-full p-2 pl-5">
        <Search size={20} aria-hidden className="shrink-0 text-berry-600" />
        <input
          ref={input}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          aria-label="Mahsulot nomi boʻyicha qidirish"
          placeholder={category ? `${category.name} ichida qidirish` : 'Mahsulot nomini yozing'}
          value={text}
          onChange={(e) => search(e.target.value)}
          className="min-w-0 flex-1 bg-transparent py-2 text-lg outline-none placeholder:text-muted/70"
        />
        {text && (
          <button type="button" className="icon-btn hover:bg-white" aria-label="Qidiruvni tozalash" onClick={() => { search(''); input.current?.focus() }}>
            <X size={18} aria-hidden />
          </button>
        )}
      </form>
      {!searching && recentSearches.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Oxirgi qidiruvlar:</span>
          {recentSearches.slice(0, 5).map((q) => (
            <button key={q} type="button" className="chip" onClick={() => search(q)}>{q}</button>
          ))}
          <button type="button" className="text-sm font-semibold text-berry-600" onClick={clearSearches}>Tozalash</button>
        </div>
      )}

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
          <select className="field min-h-10! w-auto! rounded-full! py-1.5! max-[420px]:flex-1" value={activeSort} onChange={(e) => setParam('saralash', e.target.value)}>
            {Object.entries(sortLabels).filter(([key]) => key !== 'sold' || hasSales).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      <p className="mb-3 text-sm text-muted" role="status">{result.length} ta mahsulot</p>
      {result.length > 0 ? (
        <ProductGrid products={result} />
      ) : (
        <EmptyState
          icon={SearchX}
          title="Mahsulot topilmadi"
          text={searching ? `“${text.trim()}” nomli mahsulot yoʻq. Boshqa soʻz yozing yoki filtrlarni olib tashlang.` : 'Tanlangan filtrlarga mos shirinlik yoʻq. Filtrlarni olib tashlab koʻring.'}
        >
          <Link to="/katalog" className="btn btn-primary" onClick={() => setText('')}>Hammasini koʻrsatish</Link>
        </EmptyState>
      )}
    </div>
  )
}
