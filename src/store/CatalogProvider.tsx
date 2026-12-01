import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { visibleCategories, visibleProducts } from '../domain/catalog'
import type { Catalog, Category, Product } from '../domain/types'
import type { CatalogRepository } from '../services/catalogRepository'
import { createStrictContext } from './createContext'

interface CatalogValue {
  catalog: Catalog
  categories: Category[]
  products: Product[]
  categoryById: (id: string) => Category | undefined
}

const [Provider, useCatalog] = createStrictContext<CatalogValue>('Catalog')
export { useCatalog }

export function CatalogProvider({ repository, children }: { repository: CatalogRepository; children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setFailed(false)
    repository.load().then(
      (data) => active && setCatalog(data),
      () => active && setFailed(true),
    )
    return () => {
      active = false
    }
  }, [repository, attempt])

  const value = useMemo<CatalogValue | null>(() => {
    if (!catalog) return null
    const categories = visibleCategories(catalog)
    return {
      catalog,
      categories,
      products: visibleProducts(catalog),
      categoryById: (id) => categories.find((c) => c.id === id),
    }
  }, [catalog])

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
