import { toDateKey } from '../lib/format'
import { isDiscountLive } from './pricing'
import type { Catalog, Discount } from './types'

export interface Analytics {
  views: Record<string, number>
  categories: Record<string, number>
  searches: Record<string, number>
  daily: Record<string, number>
  /** Namuna maʼlumot (haqiqiy tashriflar emas). */
  sample: boolean
}

export const emptyAnalytics = (): Analytics => ({ views: {}, categories: {}, searches: {}, daily: {}, sample: false })
const bump = (rec: Record<string, number>, key: string, by = 1) => ({ ...rec, [key]: (rec[key] ?? 0) + by })

export function recordView(a: Analytics, productId: string, categoryId: string, day: string): Analytics {
  return { ...a, views: bump(a.views, productId), categories: bump(a.categories, categoryId), daily: bump(a.daily, day) }
}

export function recordSearch(a: Analytics, query: string): Analytics {
  const q = query.trim().toLowerCase()
  return q.length < 2 ? a : { ...a, searches: bump(a.searches, q) }
}

export function lastDays(a: Analytics, count: number, now: Date): { day: string; label: string; count: number }[] {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (count - 1 - i))
    const day = toDateKey(date)
    return { day, label: `${date.getDate()}.${String(date.getMonth() + 1).padStart(2, '0')}`, count: a.daily[day] ?? 0 }
  })
}

export function topEntries(rec: Record<string, number>, limit: number): [string, number][] {
  return Object.entries(rec).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, limit)
}

export const totalViews = (a: Analytics): number => Object.values(a.views).reduce((s, n) => s + n, 0)

function rng(seed: number) {
  let s = seed >>> 0
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

/** Demo uchun deterministik namuna: oxirgi 14 kun. */
export function sampleAnalytics(catalog: Catalog, now: Date): Analytics {
  const rand = rng(catalog.products.length * 7919 + 13)
  let a: Analytics = { ...emptyAnalytics(), sample: true }
  const days = lastDays(a, 14, now)
  const weights = catalog.products.map((p) => Math.max(1, p.popularity))
  const total = weights.reduce((s, w) => s + w, 0)
  days.forEach((d, i) => {
    const n = Math.round(18 + rand() * 30 + i * 1.6)
    for (let k = 0; k < n; k += 1) {
      let pick = rand() * total
      const idx = weights.findIndex((w) => (pick -= w) <= 0)
      const p = catalog.products[idx < 0 ? 0 : idx]
      if (p) a = recordView(a, p.id, p.categoryId, d.day)
    }
  })
  const words: [string, number][] = [['tort', 41], ['makaron', 33], ['shokolad', 27], ['paxlava', 19], ['kapkeyk', 16], ['pechenye', 12], ['kruassan', 9]]
  for (const [w, n] of words) a = { ...a, searches: bump(a.searches, w, Math.round(n * (0.8 + rand() * 0.4))) }
  return a
}

export function catalogStats(catalog: Catalog, discounts: Discount[], now: Date) {
  const prices = catalog.products.map((p) => p.price)
  const sum = prices.reduce((s, n) => s + n, 0)
  return {
    products: catalog.products.length,
    categories: catalog.categories.length,
    inStock: catalog.products.filter((p) => p.availability === 'in_stock').length,
    preorder: catalog.products.filter((p) => p.availability === 'preorder').length,
    outOfStock: catalog.products.filter((p) => p.availability === 'out_of_stock').length,
    withDiscount: catalog.products.filter((p) => p.oldPrice !== undefined && p.oldPrice > p.price).length,
    liveDiscounts: discounts.filter((d) => isDiscountLive(d, now)).length,
    min: prices.length ? Math.min(...prices) : 0,
    max: prices.length ? Math.max(...prices) : 0,
    average: prices.length ? Math.round(sum / prices.length) : 0,
    perCategory: catalog.categories.map((c) => ({ id: c.id, name: c.name, count: catalog.products.filter((p) => p.categoryId === c.id).length })),
  }
}
