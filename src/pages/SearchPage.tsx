import { Search, SearchX, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigationType, useSearchParams } from 'react-router-dom'
import { ProductGrid } from '../components/product/ProductGrid'
import { EmptyState } from '../components/ui/EmptyState'
import { SectionHeader } from '../components/ui/SectionHeader'
import { sortProducts } from '../domain/catalog'
import { searchProducts } from '../domain/search'
import { useTitle } from '../hooks/useTitle'
import { analytics } from '../services/analytics'
import { useCatalog } from '../store/CatalogProvider'
import { useUser } from '../store/UserProvider'

export function SearchPage() {
  const { catalog, categories, products } = useCatalog()
  const { recentSearches, rememberSearch, clearSearches } = useUser()
  const [params, setParams] = useSearchParams()
  const navigationType = useNavigationType()
  const urlQuery = params.get('q') ?? ''
  const [text, setText] = useState(urlQuery)
  const input = useRef<HTMLInputElement>(null)
  useTitle('Qidiruv')

  // Orqaga/oldinga yoki havola orqali oʻzgarganda maydonni yangilaydi.
  useEffect(() => {
    if (navigationType !== 'REPLACE') setText(urlQuery)
  }, [urlQuery, navigationType])

  useEffect(() => {
    input.current?.focus({ preventScroll: true })
  }, [])

  const remember = (query: string) => {
    rememberSearch(query)
    analytics.search(query)
  }
  const search = (value: string) => {
    setText(value)
    setParams(value ? { q: value } : {}, { replace: true })
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    remember(text)
    input.current?.blur()
  }
  const results = searchProducts(catalog, text)
  const hasQuery = text.trim() !== ''

  return (
    <div className="shell">
      <h1 className="mb-5 text-4xl text-berry-900 sm:text-6xl">Qidiruv</h1>
      <form role="search" onSubmit={submit} className="glass flex items-center gap-2 rounded-full p-2 pl-5">
        <Search size={20} aria-hidden className="shrink-0 text-berry-600" />
        <input
          ref={input}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          aria-label="Mahsulot qidirish"
          placeholder="Masalan, shokolad"
          value={text}
          onChange={(e) => search(e.target.value)}
          className="min-w-0 flex-1 bg-transparent py-2 text-lg outline-none placeholder:text-muted/70"
        />
        {text && (
          <button type="button" className="icon-btn hover:bg-white" aria-label="Qidiruvni tozalash" onClick={() => { search(''); input.current?.focus() }}>
            <X size={18} aria-hidden />
          </button>
        )}
        <button type="submit" className="btn btn-primary max-sm:hidden!">Qidirish</button>
      </form>

      {!hasQuery ? (
        <>
          {recentSearches.length > 0 && (
            <section className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-xl">Oxirgi qidiruvlar</h2>
                <button type="button" className="text-sm font-semibold text-berry-600" onClick={clearSearches}>Tozalash</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((q) => (
                  <button key={q} type="button" className="chip" onClick={() => search(q)}>{q}</button>
                ))}
              </div>
            </section>
          )}
          <section className="mt-6">
            <h2 className="mb-2 text-xl">Kategoriyalar</h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link key={c.id} to={`/katalog/${c.slug}`} className="chip">{c.name}</Link>
              ))}
            </div>
          </section>
          <section className="mt-10">
            <SectionHeader title="Koʻp tanlanadi" />
            <ProductGrid products={sortProducts(products, 'popular').slice(0, 4)} />
          </section>
        </>
      ) : (
        <div className="mt-6" onClickCapture={() => remember(text)}>
          <p className="mb-3 text-sm text-muted" role="status">{results.length} ta natija</p>
          {results.length > 0 ? (
            <ProductGrid products={results} />
          ) : (
            <EmptyState icon={SearchX} title="Hech narsa topilmadi" text={`“${text.trim()}” boʻyicha mahsulot yoʻq. Qisqaroq soʻz yozing yoki katalogni koʻring.`}>
              <Link to="/katalog" className="btn btn-primary">Katalogni ochish</Link>
            </EmptyState>
          )}
        </div>
      )}
    </div>
  )
}
