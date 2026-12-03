import { shop } from '../config/shop'
import { normalize } from '../lib/text'
import type { Catalog, Category, Order, Product, Selection } from './types'

export type SortKey = 'popular' | 'new' | 'price_asc' | 'price_desc' | 'sold'

export const sortLabels: Record<SortKey, string> = {
  popular: 'Mashhurlari',
  new: 'Yangilari',
  price_asc: 'Arzonroq',
  price_desc: 'Qimmatroq',
  sold: 'Koʻp sotilgan',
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

export const isAvailable = (product: Product): boolean =>
  product.availability !== 'out_of_stock' && (product.stock === undefined || product.stock > 0)

/** Bir mahsulotdan buyurtmaga qoʻshish mumkin boʻlgan eng koʻp miqdor (ombor va umumiy chegara). */
export const maxQuantityFor = (product: Product): number =>
  Math.max(0, Math.min(shop.maxQuantity, product.stock ?? shop.maxQuantity))

/** Ombor kam qolganda (5 tagacha) koʻrsatiladi. */
export const lowStock = (product: Product): number | null =>
  product.availability === 'in_stock' && product.stock !== undefined && product.stock > 0 && product.stock <= 5 ? product.stock : null

/**
 * Haqiqiy sotuv soni: adminda kiritilgan `sold` + shu brauzerdagi bekor qilinmagan buyurtmalar.
 * Maʼlumot boʻlmasa 0 — hech qanday taxminiy raqam yaratilmaydi.
 */
export function salesCounts(products: Product[], orders: Order[]): Map<string, number> {
  const counts = new Map(products.map((p) => [p.id, p.sold ?? 0]))
  for (const order of orders) {
    if (order.status === 'cancelled') continue
    for (const item of order.items) if (counts.has(item.productId)) counts.set(item.productId, (counts.get(item.productId) ?? 0) + item.quantity)
  }
  return counts
}

export function bestSellers(products: Product[], orders: Order[], limit = 12): Product[] {
  const counts = salesCounts(products, orders)
  return products
    .filter((p) => (counts.get(p.id) ?? 0) > 0)
    .sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) || b.popularity - a.popularity)
    .slice(0, limit)
}

/** Faqat mahsulot nomi boʻyicha; barcha soʻzlar nomda boʻlishi kerak (oʻ/o‘/o' bir xil). */
export function searchByName(products: Product[], query: string): Product[] {
  const tokens = normalize(query).split(' ').filter(Boolean)
  if (tokens.length === 0) return products
  return products.filter((p) => {
    const name = normalize(p.name)
    return tokens.every((t) => name.includes(t))
  })
}

export function discountPercent(product: Product): number {
  if (!product.oldPrice || product.oldPrice <= product.price) return 0
  return Math.round((1 - product.price / product.oldPrice) * 100)
}

const comparators: Record<SortKey, (a: Product, b: Product) => number> = {
  popular: (a, b) => b.popularity - a.popularity,
  new: (a, b) => b.createdAt.localeCompare(a.createdAt),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  sold: (a, b) => (b.sold ?? 0) - (a.sold ?? 0) || b.popularity - a.popularity,
}

export function sortProducts(products: Product[], key: SortKey, orders: Order[] = []): Product[] {
  if (key === 'sold') {
    const counts = salesCounts(products, orders)
    return [...products].sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) || b.popularity - a.popularity)
  }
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
