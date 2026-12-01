import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { home } from '../config/home'
import { staticCatalog } from '../services/catalogRepository'

const { categories, products } = staticCatalog
const unique = (values: string[]) => new Set(values).size === values.length
const validImage = (src: string) => src.startsWith('https://') || existsSync(`public/${src.replace(/^\.\//, '')}`)

describe('katalog maʼlumotlari', () => {
  it('ID va sluglar takrorlanmaydi', () => {
    for (const list of [categories, products]) {
      expect(unique(list.map((x) => x.id))).toBe(true)
      expect(unique(list.map((x) => x.slug))).toBe(true)
    }
  })

  it('har bir koʻrinadigan kategoriyada mahsulot bor', () => {
    for (const c of categories.filter((c) => c.visible)) {
      expect(products.some((p) => p.categoryId === c.id), c.name).toBe(true)
    }
  })

  it.each(products.map((p) => [p.id, p] as const))('%s toʻgʻri toʻldirilgan', (_, p) => {
    expect(categories.map((c) => c.id)).toContain(p.categoryId)
    expect(p.name && p.shortDescription && p.description).toBeTruthy()
    expect(Number.isInteger(p.price) && p.price > 0).toBe(true)
    if (p.oldPrice !== undefined) expect(p.oldPrice).toBeGreaterThan(p.price)
    expect(['in_stock', 'preorder', 'out_of_stock']).toContain(p.availability)
    expect(p.images.length).toBeGreaterThan(0)
    expect(p.images.every(validImage)).toBe(true)
    expect(Number.isNaN(Date.parse(p.createdAt))).toBe(false)
    expect(unique(p.options.map((o) => o.id))).toBe(true)
    for (const option of p.options) {
      expect(option.choices.length).toBeGreaterThan(0)
      expect(option.choices[0]?.priceDelta).toBe(0)
    }
  })

  it('mahsulot rasmlari takrorlanmaydi', () => {
    expect(unique(products.map((p) => p.images[0] ?? ''))).toBe(true)
  })

  it('bosh sahifadagi tanlangan mahsulot mavjud', () => {
    expect(products.map((p) => p.id)).toContain(home.featuredProductId)
  })
})
