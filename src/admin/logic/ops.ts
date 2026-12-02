import type { Catalog, Category, Product } from '../../domain/types'

export const sortedByOrder = <T extends { order: number }>(items: T[]): T[] => [...items].sort((a, b) => a.order - b.order)
export const renumber = <T extends { order: number }>(items: T[]): T[] => sortedByOrder(items).map((item, i) => ({ ...item, order: i + 1 }))

/** Elementni tartibda bir qadam yuqoriga (-1) yoki pastga (1) suradi. */
export function moveItem<T extends { id: string; order: number }>(items: T[], id: string, dir: -1 | 1): T[] {
  const list = renumber(items)
  const i = list.findIndex((x) => x.id === id)
  const j = i + dir
  if (i < 0 || j < 0 || j >= list.length) return list
  const a = list[i]!, b = list[j]!
  list[i] = { ...b, order: a.order }
  list[j] = { ...a, order: b.order }
  return sortedByOrder(list)
}

export const upsertById = <T extends { id: string }>(items: T[], item: T): T[] => (items.some((x) => x.id === item.id) ? items.map((x) => (x.id === item.id ? item : x)) : [...items, item])
export const removeById = <T extends { id: string }>(items: T[], id: string): T[] => items.filter((x) => x.id !== id)

export const upsertProduct = (c: Catalog, product: Product): Catalog => ({ ...c, products: upsertById(c.products, product) })
export const deleteProduct = (c: Catalog, id: string): Catalog => ({ ...c, products: removeById(c.products, id) })
export const upsertCategory = (c: Catalog, category: Category): Catalog => ({ ...c, categories: upsertById(c.categories, category) })

/**
 * Kategoriyani oʻchiradi. Ichida mahsulot boʻlsa, ularni `moveToId` kategoriyasiga koʻchiradi.
 * Mahsulot bor-u, yaroqli maqsad kategoriya berilmasa — null (hech narsa oʻzgarmaydi).
 */
export function deleteCategory(c: Catalog, id: string, moveToId?: string): Catalog | null {
  const has = c.products.some((p) => p.categoryId === id)
  if (has && (!moveToId || moveToId === id || !c.categories.some((x) => x.id === moveToId))) return null
  return {
    categories: removeById(c.categories, id),
    products: has ? c.products.map((p) => (p.categoryId === id ? { ...p, categoryId: moveToId! } : p)) : c.products,
  }
}

export const nextOrder = (items: { order: number }[]): number => items.reduce((m, x) => Math.max(m, x.order), 0) + 1
