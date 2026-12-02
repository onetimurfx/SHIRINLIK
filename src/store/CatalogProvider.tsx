import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { visibleCategories, visibleProducts } from '../domain/catalog'
import { normalizeCatalog } from '../domain/normalize'
import { applyDiscounts } from '../domain/pricing'
import type { Catalog, Category, Product } from '../domain/types'
import type { CatalogRepository } from '../services/catalogRepository'
import { createStrictContext } from './createContext'
import { useSite } from './SiteProvider'
import { usePersistentState } from './usePersistentState'

interface CatalogValue {
  /** Chegirmalar qoʻllangan, hamma mahsulotlar bilan (qidiruv uchun). */
  catalog: Catalog
  /** Admin tahrirlaydigan asl katalog (chegirmasiz). */
  rawCatalog: Catalog
  categories: Category[]
  /** Doʻkonda koʻrinadigan, chegirma qoʻllangan mahsulotlar. */
  products: Product[]
  categoryById: (id: string) => Category | undefined
  setCatalog: (change: (current: Catalog) => Catalog) => void
  /** Boshlangʻich demo katalogni tiklaydi. */
  resetCatalog: () => void
  isCustomized: boolean
}

const [Provider, useCatalog] = createStrictContext<CatalogValue>('Catalog')
export { useCatalog }

const isAny = (v: unknown): v is unknown => v !== undefined

export function CatalogProvider({ repository, children }: { repository: CatalogRepository; children: ReactNode }) {
  const { site } = useSite()
  const [seed, setSeed] = useState<Catalog | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [stored, setStored] = usePersistentState<unknown>('catalog', isAny, null)
  const seedRef = useRef<Catalog | null>(null)
  seedRef.current = seed

  useEffect(() => {
    let active = true
    setFailed(false)
    repository.load().then(
      (data) => active && setSeed(data),
      () => active && setFailed(true),
    )
    return () => {
      active = false
    }
  }, [repository, attempt])

  const value = useMemo<CatalogValue | null>(() => {
    if (!seed) return null
    const rawCatalog = normalizeCatalog(stored) ?? seed
    const now = new Date()
    const catalog: Catalog = { categories: rawCatalog.categories, products: applyDiscounts(rawCatalog.products, site.discounts, now) }
    const categories = visibleCategories(catalog)
    return {
      catalog,
      rawCatalog,
      categories,
      products: visibleProducts(catalog),
      categoryById: (id) => categories.find((c) => c.id === id),
      setCatalog: (change) =>
        setStored((current: unknown) => {
          const base = normalizeCatalog(current) ?? seedRef.current
          return base ? (normalizeCatalog(change(base)) ?? base) : current
        }),
      resetCatalog: () => setStored(null),
      isCustomized: stored !== null,
    }
  }, [seed, stored, site.discounts, setStored])

  if (failed)
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <p className="mb-4 text-lg">Katalog yuklanmadi. Internet aloqasini tekshirib, qayta urinib koʻring.</p>
          <button type="button" className="btn btn-primary" onClick={() => setAttempt((n) => n + 1)}>
            Qayta yuklash
          </button>
        </div>
      </div>
    )
  if (!value)
    return (
      <div className="grid min-h-dvh place-items-center" role="status">
        Katalog yuklanmoqda…
      </div>
    )
  return <Provider value={value}>{children}</Provider>
}
