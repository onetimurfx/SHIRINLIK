import { describe, expect, it } from 'vitest'
import { defaultSite } from '../config/siteDefaults'
import { normalizeCatalog, normalizeSite } from '../domain/normalize'
import { applyDiscounts, discountedPrice } from '../domain/pricing'
import { emptyAnalytics, recordSearch, recordView } from '../domain/stats'
import { isDefaultTheme, primaryReadable, themeVars } from '../domain/theme'
import type { Catalog, Discount } from '../domain/types'
import { createBackup, parseBackup } from '../admin/logic/backup'
import { discountStatus, validateBanner, validateCategory, validateDiscount } from '../admin/logic/forms'
import { deleteCategory, moveItem, upsertProduct } from '../admin/logic/ops'
import { draftToProduct, emptyDraft, validateDraft, applyType } from '../admin/logic/productForm'
import { adminSession } from '../services/adminSession'
import products from '../data/products.json'
import categories from '../data/categories.json'

const catalog = { categories, products } as unknown as Catalog
const now = new Date('2026-12-02T10:00:00')

describe('sayt sozlamalari', () => {
  it('buzilgan maʼlumot standartga qaytadi', () => {
    expect(normalizeSite('xato')).toEqual(defaultSite())
    expect(normalizeSite({ theme: { primary: 'qizil', glassOpacity: 999 } }).theme.primary).toBe(defaultSite().theme.primary)
    expect(normalizeSite({ theme: { glassOpacity: 999 } }).theme.glassOpacity).toBeLessThanOrEqual(100)
  })
  it('savatcha, tezkor buyurtma va buyurtmalar standart yoqilgan, sevimlilar oʻchiq, profil doim yoqilgan', () => {
    const f = defaultSite().features
    expect([f.cart, f.quickOrder, f.orders, f.favorites]).toEqual([true, true, true, false])
    expect(f.profile).toBe(true)
    expect(normalizeSite({ features: { profile: false } }).features.profile).toBe(true)
  })
  it('buzilgan katalog null qaytaradi', () => {
    expect(normalizeCatalog(null)).toBeNull()
    expect(normalizeCatalog({ categories: 1 })).toBeNull()
  })
})

describe('mavzu', () => {
  it('standart mavzu CSS oʻzgaruvchisini oʻzgartirmaydi', () => {
    const t = defaultSite().theme
    expect(isDefaultTheme(t)).toBe(true)
    expect(themeVars(t)).toEqual({})
  })
  it('rang va shaffoflik oʻzgaruvchilarga aylanadi', () => {
    const v = themeVars({ primary: '#1f6f8b', background: '#eef4fb', glassOpacity: 40, glassBlur: 10 })
    expect(v['--color-berry-600']).toBe('#1f6f8b')
    expect(v['--glass-blur']).toBe('10px')
    expect(Number(v['--glass-k'])).toBeLessThan(1)
  })
  it('juda och rang ogohlantiriladi', () => {
    expect(primaryReadable('#ffe9a0')).toBe(false)
    expect(primaryReadable('#b5144e')).toBe(true)
  })
})

describe('chegirmalar', () => {
  const base: Discount = { id: 'd', name: 'Test', percent: 20, scope: 'category', targetIds: ['tortlar'], active: true, startsAt: '', endsAt: '' }
  it('faqat tanlangan kategoriyaga qoʻllanadi', () => {
    const out = applyDiscounts(catalog.products, [base], now)
    for (const p of out) {
      const orig = catalog.products.find((x) => x.id === p.id)!
      if (p.categoryId === 'tortlar') { expect(p.price).toBeLessThan(orig.price); expect(p.oldPrice).toBeGreaterThanOrEqual(orig.price) } else expect(p.price).toBe(orig.price)
    }
  })
  it('oʻchiq yoki muddati oʻtgan chegirma ishlamaydi', () => {
    expect(applyDiscounts(catalog.products, [{ ...base, active: false }], now)).toEqual(catalog.products)
    expect(applyDiscounts(catalog.products, [{ ...base, endsAt: '2026-01-01' }], now)).toEqual(catalog.products)
    expect(discountStatus({ ...base, startsAt: '2027-01-01' }, '2026-12-02')).toBe('scheduled')
  })
  it('narx yuzlikka yaxlitlanadi', () => expect(discountedPrice(100000, 10) % 100).toBe(0))
  it('tekshiruv', () => {
    expect(validateDiscount({ id: null, name: '', percent: '95', scope: 'product', targetIds: [], active: true, startsAt: '2026-02-02', endsAt: '2026-01-01' })).toMatchObject({ name: expect.any(String), percent: expect.any(String), targets: expect.any(String), endsAt: expect.any(String) })
  })
})

describe('admin amallari', () => {
  it('yangi mahsulot tur shablonidan yaratiladi va tekshiriladi', () => {
    const type = defaultSite().productTypes.find((t) => t.id === 'tort')!
    let d = applyType(emptyDraft('tortlar'), type)
    expect(d.options.length).toBeGreaterThan(0)
    expect(Object.keys(validateDraft(d, catalog.categories, catalog.products))).toEqual(expect.arrayContaining(['name', 'slug', 'price']))
    d = { ...d, name: 'Yangi tort', slug: 'yangi-tort', price: '350 000' }
    expect(validateDraft(d, catalog.categories, catalog.products)).toEqual({})
    const p = draftToProduct(d, undefined, catalog.products, now)
    expect(p.price).toBe(350000)
    expect(upsertProduct(catalog, p).products).toHaveLength(catalog.products.length + 1)
  })
  it('band slug rad etiladi', () => {
    const d = { ...emptyDraft('tortlar'), name: 'X', slug: catalog.products[0]!.slug, price: '5000' }
    expect(validateDraft(d, catalog.categories, catalog.products).slug).toBeTruthy()
  })
  it('mahsuloti bor kategoriya koʻchirmasdan oʻchmaydi', () => {
    const id = catalog.categories[0]!.id
    expect(deleteCategory(catalog, id)).toBeNull()
    const moved = deleteCategory(catalog, id, catalog.categories[1]!.id)!
    expect(moved.categories.some((c) => c.id === id)).toBe(false)
    expect(moved.products.every((p) => p.categoryId !== id)).toBe(true)
  })
  it('tartib almashadi', () => {
    const moved = moveItem(catalog.categories, catalog.categories[1]!.id, -1)
    expect(moved.find((c) => c.id === catalog.categories[1]!.id)!.order).toBe(catalog.categories[0]!.order)
  })
  it('kategoriya va banner tekshiruvi', () => {
    expect(validateCategory({ id: null, name: '', slug: 'Bad Slug', description: '', image: '', visible: true }, catalog.categories)).toMatchObject({ name: expect.any(String), slug: expect.any(String) })
    expect(validateBanner({ id: null, title: '', subtitle: '', image: '', buttonLabel: '', buttonLink: 'katalog', active: true })).toMatchObject({ title: expect.any(String), buttonLink: expect.any(String) })
  })
})

describe('zaxira va statistika', () => {
  it('zaxira nusxa aylanib keladi', () => {
    const text = JSON.stringify(createBackup(catalog, defaultSite(), null, now))
    const parsed = parseBackup(text)
    expect(parsed.ok && parsed.catalog.products.length).toBe(catalog.products.length)
  })
  it('notoʻgʻri zaxira rad etiladi', () => {
    expect(parseBackup('{{')).toMatchObject({ ok: false })
    expect(parseBackup('{"app":"boshqa"}')).toMatchObject({ ok: false })
  })
  it('koʻrish va qidiruv hisoblanadi', () => {
    let a = recordView(emptyAnalytics(), 'p1', 'c1', '2026-12-02')
    a = recordView(a, 'p1', 'c1', '2026-12-02')
    a = recordSearch(a, ' Tort ')
    expect(a.views.p1).toBe(2)
    expect(a.searches.tort).toBe(1)
  })
})

describe('admin kirishi (demo)', () => {
  it('toʻgʻri va notoʻgʻri parol', () => {
    expect(adminSession.login('admin', 'xato')).toBe(false)
    expect(adminSession.isActive()).toBe(false)
    expect(adminSession.login('admin', 'shirinlik2026', 1000)).toBe(true)
    expect(adminSession.isActive(2000)).toBe(true)
    expect(adminSession.isActive(1000 + 13 * 3_600_000)).toBe(false)
    adminSession.logout()
    expect(adminSession.isActive()).toBe(false)
  })
})
