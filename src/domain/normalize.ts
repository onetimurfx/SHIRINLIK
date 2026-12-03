import { defaultFeatures, defaultSite, DEFAULT_THEME } from '../config/siteDefaults'
import { normalizeHex } from './theme'
import type { Availability, Banner, Catalog, Category, Discount, DiscountScope, FeatureId, OptionChoice, Product, ProductOption, ProductType, SiteSettings } from './types'

type Rec = Record<string, unknown>
export const isRecord = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown, d = ''): string => (typeof v === 'string' ? v : d)
const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
const strings = (v: unknown): string[] => list(v).filter((x): x is string => typeof x === 'string')

export function normalizeOptions(raw: unknown): ProductOption[] {
  return list(raw).flatMap((o): ProductOption[] => {
    if (!isRecord(o) || !str(o.id) || !str(o.name)) return []
    const choices = list(o.choices).flatMap((c): OptionChoice[] => (isRecord(c) && str(c.id) && str(c.label) ? [{ id: str(c.id), label: str(c.label), priceDelta: num(c.priceDelta, 0) }] : []))
    return choices.length ? [{ id: str(o.id), name: str(o.name), choices }] : []
  })
}

function normalizeCategory(c: unknown, index: number): Category[] {
  if (!isRecord(c) || !str(c.id) || !str(c.slug) || !str(c.name)) return []
  return [{ id: str(c.id), slug: str(c.slug), name: str(c.name), description: str(c.description), image: str(c.image), order: num(c.order, index + 1), visible: c.visible !== false }]
}

const availabilities: Availability[] = ['in_stock', 'preorder', 'out_of_stock']

function normalizeProduct(p: unknown): Product[] {
  if (!isRecord(p) || !str(p.id) || !str(p.slug) || !str(p.name) || !str(p.categoryId)) return []
  const price = num(p.price, 0)
  if (price <= 0) return []
  const old = num(p.oldPrice, 0)
  return [{
    id: str(p.id), slug: str(p.slug), categoryId: str(p.categoryId), name: str(p.name), price,
    ...(old > price ? { oldPrice: old } : {}),
    ...(str(p.typeId) ? { typeId: str(p.typeId) } : {}),
    ...(typeof p.stock === 'number' && Number.isFinite(p.stock) && p.stock >= 0 ? { stock: Math.trunc(p.stock) } : {}),
    ...(typeof p.sold === 'number' && Number.isFinite(p.sold) && p.sold > 0 ? { sold: Math.trunc(p.sold) } : {}),
    unit: str(p.unit, 'dona'), shortDescription: str(p.shortDescription), description: str(p.description),
    images: strings(p.images), availability: availabilities.find((a) => a === p.availability) ?? 'in_stock',
    leadDays: clamp(Math.trunc(num(p.leadDays, 0)), 0, 60), popularity: num(p.popularity, 50),
    createdAt: Number.isNaN(Date.parse(str(p.createdAt))) ? '2026-01-01' : str(p.createdAt),
    tags: strings(p.tags), options: normalizeOptions(p.options),
    attributes: list(p.attributes).flatMap((a) => (isRecord(a) && str(a.label) ? [{ label: str(a.label), value: str(a.value) }] : [])),
  }]
}

/** Notoʻgʻri yozuvlarni tashlab yuboradi. Katalog shakli yaroqsiz boʻlsa — null. */
export function normalizeCatalog(raw: unknown): Catalog | null {
  if (!isRecord(raw) || !Array.isArray(raw.categories) || !Array.isArray(raw.products)) return null
  return { categories: raw.categories.flatMap(normalizeCategory), products: raw.products.flatMap(normalizeProduct) }
}

const scopes: DiscountScope[] = ['all', 'category', 'product']

export function normalizeSite(raw: unknown): SiteSettings {
  const d = defaultSite()
  const r = isRecord(raw) ? raw : {}
  const b = isRecord(r.brand) ? r.brand : {}
  const t = isRecord(r.theme) ? r.theme : {}
  const f = isRecord(r.features) ? r.features : {}

  const banners = Array.isArray(r.banners)
    ? r.banners.flatMap((x, i): Banner[] => (isRecord(x) && str(x.id) ? [{ id: str(x.id), title: str(x.title), subtitle: str(x.subtitle), image: str(x.image), buttonLabel: str(x.buttonLabel), buttonLink: str(x.buttonLink, '/katalog'), active: x.active !== false, order: num(x.order, i + 1) }] : []))
    : d.banners
  const discounts = Array.isArray(r.discounts)
    ? r.discounts.flatMap((x): Discount[] => (isRecord(x) && str(x.id) ? [{ id: str(x.id), name: str(x.name, 'Chegirma'), percent: clamp(Math.round(num(x.percent, 10)), 1, 90), scope: scopes.find((s) => s === x.scope) ?? 'all', targetIds: strings(x.targetIds), active: x.active === true, startsAt: str(x.startsAt), endsAt: str(x.endsAt) }] : []))
    : d.discounts
  const productTypes = Array.isArray(r.productTypes)
    ? r.productTypes.flatMap((x): ProductType[] => (isRecord(x) && str(x.id) && str(x.name) ? [{ id: str(x.id), name: str(x.name), unit: str(x.unit, 'dona'), attributeLabels: strings(x.attributeLabels), options: normalizeOptions(x.options) }] : []))
    : d.productTypes

  const features = defaultFeatures()
  for (const id of Object.keys(features) as FeatureId[]) if (typeof f[id] === 'boolean') features[id] = f[id]
  features.profile = true

  return {
    brand: {
      name: str(b.name).trim() || d.brand.name, tagline: str(b.tagline, d.brand.tagline), logo: str(b.logo), phone: str(b.phone),
      address: str(b.address, d.brand.address), workingHours: str(b.workingHours, d.brand.workingHours), telegram: str(b.telegram), instagram: str(b.instagram),
    },
    theme: {
      primary: normalizeHex(str(t.primary), DEFAULT_THEME.primary), background: normalizeHex(str(t.background), DEFAULT_THEME.background),
      glassOpacity: clamp(Math.round(num(t.glassOpacity, DEFAULT_THEME.glassOpacity)), 20, 100), glassBlur: clamp(Math.round(num(t.glassBlur, DEFAULT_THEME.glassBlur)), 0, 40),
    },
    banners: [...banners].sort((a, c) => a.order - c.order), discounts, productTypes, features,
  }
}
