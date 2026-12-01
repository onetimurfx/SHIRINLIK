import type { Catalog, Category, Product, Selection } from './types'

export type SortKey = 'popular' | 'new' | 'price_asc' | 'price_desc'

export const sortLabels: Record<SortKey, string> = {
  popular: 'Mashhurlari',
  new: 'Yangilari',
  price_asc: 'Arzonroq',
  price_desc: 'Qimmatroq',
}

export const isSortKey = (value: string | null): value is SortKey => value !== null && Object.hasOwn(sortLabels, value)

export function visibleCategories(catalog: Catalog): Category[] {
  return catalog.categories.filter((c) => c.visible).sort((a, b) => a.order - b.order)
}

/** Yashirilgan kategoriyadagi mahsulotlar doʻkonda koʻrinmaydi. */
export function visibleProducts(catalog: Catalog): Product[] {
  const ids = new Set(visibleCategories(catalog).map((c) => c.id))
  return catalog.products.filter((p) => ids.has(p.categoryId))
}

export const isAvailable = (product: Product): boolean => product.availability !== 'out_of_stock'

export function discountPercent(product: Product): number {
  if (!product.oldPrice || product.oldPrice <= product.price) return 0
  return Math.round((1 - product.price / product.oldPrice) * 100)
}

const comparators: Record<SortKey, (a: Product, b: Product) => number> = {
  popular: (a, b) => b.popularity - a.popularity,
  new: (a, b) => b.createdAt.localeCompare(a.createdAt),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
}

export function sortProducts(products: Product[], key: SortKey): Product[] {
  return [...products].sort(comparators[key])
}

export interface ProductFilter {
  categoryId?: string
  onlyAvailable?: boolean
  onlyDiscounted?: boolean
}

export function filterProducts(products: Product[], filter: ProductFilter): Product[] {
  return products.filter(
    (p) =>
      (!filter.categoryId || p.categoryId === filter.categoryId) &&
      (!filter.onlyAvailable || isAvailable(p)) &&
      (!filter.onlyDiscounted || discountPercent(p) > 0),
  )
}

export function defaultSelection(product: Product): Selection {
  return Object.fromEntries(product.options.flatMap((o) => (o.choices[0] ? [[o.id, o.choices[0].id]] : [])))
}

/** Notoʻgʻri yoki eskirgan tanlovlarni standart qiymat bilan almashtiradi. */
export function resolveSelection(product: Product, selection: Selection) {
  const resolved: Selection = {}
  const labels: string[] = []
  let price = product.price
  for (const option of product.options) {
    const choice = option.choices.find((c) => c.id === selection[option.id]) ?? option.choices[0]
    if (!choice) continue
    resolved[option.id] = choice.id
    labels.push(choice.label)
    price += choice.priceDelta
  }
  return { selection: resolved, label: labels.join(', '), price }
}
