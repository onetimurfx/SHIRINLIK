import categories from '../data/categories.json'
import products from '../data/products.json'
import type { Catalog } from '../domain/types'

/**
 * Katalog manbai. Admin panel yoki API qoʻshilganda faqat shu interfeysning
 * yangi amalga oshirilishi yoziladi; sahifalar oʻzgarmaydi.
 */
export interface CatalogRepository {
  load(): Promise<Catalog>
}

export const staticCatalog = { categories, products } as Catalog

export const staticCatalogRepository: CatalogRepository = {
  load: () => Promise.resolve(staticCatalog),
}
