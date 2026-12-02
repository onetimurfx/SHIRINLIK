import { toDateKey } from '../lib/format'
import type { Category, Discount, Product } from './types'

export function isDiscountLive(d: Discount, now: Date): boolean {
  if (!d.active || d.percent <= 0) return false
  const day = toDateKey(now)
  return (!d.startsAt || day >= d.startsAt) && (!d.endsAt || day <= d.endsAt)
}

export function discountApplies(d: Discount, product: Product): boolean {
  if (d.scope === 'all') return true
  if (d.scope === 'category') return d.targetIds.includes(product.categoryId)
  return d.targetIds.includes(product.id)
}

/** Mahsulotga amal qiladigan eng katta chegirma. */
export function bestDiscount(product: Product, discounts: Discount[], now: Date): Discount | null {
  let best: Discount | null = null
  for (const d of discounts) if (isDiscountLive(d, now) && discountApplies(d, product) && (!best || d.percent > best.percent)) best = d
  return best
}

/** Narxni 100 soʻmgacha yaxlitlaydi. */
export const discountedPrice = (price: number, percent: number): number => Math.max(100, Math.round((price * (1 - percent / 100)) / 100) * 100)

/** Chegirmani narxga qoʻllaydi; qoʻlda kiritilgan `oldPrice` kattaroq boʻlsa, saqlanadi. */
export function applyDiscount(product: Product, discounts: Discount[], now: Date): Product {
  const d = bestDiscount(product, discounts, now)
  if (!d) return product
  return { ...product, price: discountedPrice(product.price, d.percent), oldPrice: Math.max(product.oldPrice ?? 0, product.price) }
}

export function applyDiscounts(products: Product[], discounts: Discount[], now: Date): Product[] {
  return products.map((p) => applyDiscount(p, discounts, now))
}

export function discountTargetNames(d: Discount, categories: Category[], products: Product[]): string {
  if (d.scope === 'all') return 'Barcha mahsulotlar'
  const names = d.scope === 'category' ? categories.filter((c) => d.targetIds.includes(c.id)).map((c) => c.name) : products.filter((p) => d.targetIds.includes(p.id)).map((p) => p.name)
  return names.length ? names.join(', ') : 'Tanlanmagan'
}

export function countAffected(d: Discount, products: Product[]): number {
  return products.filter((p) => discountApplies(d, p)).length
}
