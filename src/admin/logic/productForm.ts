import { toDateKey } from '../../lib/format'
import { isImageSource } from '../../lib/images'
import { slugify, uniqueSlug } from '../../lib/slug'
import type { Availability, Category, OptionChoice, Product, ProductOption, ProductType } from '../../domain/types'

export interface ProductDraft {
  /** Tahrirlanayotgan mahsulot id’si; yangi mahsulot uchun null. */
  id: string | null
  name: string
  slug: string
  categoryId: string
  typeId: string
  price: string
  oldPrice: string
  unit: string
  availability: Availability
  leadDays: string
  /** Ombordagi miqdor; boʻsh — cheklanmagan. */
  stock: string
  /** Sotilgan soni (admin kiritadi); boʻsh — maʼlumot yoʻq. */
  sold: string
  popularity: string
  shortDescription: string
  description: string
  images: string[]
  options: ProductOption[]
  attributes: { label: string; value: string }[]
  isNew: boolean
}

export type DraftErrors = Partial<Record<'name' | 'slug' | 'categoryId' | 'price' | 'oldPrice' | 'leadDays' | 'stock' | 'sold' | 'popularity' | 'images' | 'options', string>>

export const MAX_PRODUCT_IMAGES = 4
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T

export function emptyDraft(categoryId: string, type?: ProductType): ProductDraft {
  return {
    id: null, name: '', slug: '', categoryId, typeId: type?.id ?? '', price: '', oldPrice: '', unit: type?.unit ?? 'dona', availability: 'in_stock', leadDays: '0', stock: '', sold: '', popularity: '50',
    shortDescription: '', description: '', images: [], options: type ? clone(type.options) : [],
    attributes: (type?.attributeLabels ?? []).map((label) => ({ label, value: '' })), isNew: true,
  }
}

export function draftFromProduct(p: Product): ProductDraft {
  return {
    id: p.id, name: p.name, slug: p.slug, categoryId: p.categoryId, typeId: p.typeId ?? '', price: String(p.price), oldPrice: p.oldPrice ? String(p.oldPrice) : '', unit: p.unit,
    availability: p.availability, leadDays: String(p.leadDays), stock: p.stock === undefined ? '' : String(p.stock), sold: p.sold ? String(p.sold) : '', popularity: String(p.popularity), shortDescription: p.shortDescription, description: p.description,
    images: [...p.images], options: clone(p.options), attributes: p.attributes.map((a) => ({ ...a })), isNew: p.tags.includes('yangi'),
  }
}

/** Turdan: birlik, parametrlar va xususiyat nomlarini qoʻllaydi (kiritilgan qiymatlar saqlanadi). */
export function applyType(draft: ProductDraft, type: ProductType): ProductDraft {
  const known = new Set(type.attributeLabels)
  const kept = draft.attributes.filter((a) => !known.has(a.label) && (a.label.trim() || a.value.trim()))
  return {
    ...draft, typeId: type.id, unit: type.unit, options: clone(type.options),
    attributes: [...type.attributeLabels.map((label) => ({ label, value: draft.attributes.find((a) => a.label === label)?.value ?? '' })), ...kept],
  }
}

/** “1 450 000” → 1450000; yaroqsiz boʻlsa null. */
export function parseMoney(text: string): number | null {
  const t = text.replace(/[\s ]/g, '')
  return /^\d{1,10}$/.test(t) ? Number(t) : null
}

export function validateDraft(d: ProductDraft, categories: Category[], products: Product[]): DraftErrors {
  const e: DraftErrors = {}
  if (d.name.trim().length < 2) e.name = 'Mahsulot nomini kiriting.'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) e.slug = 'Havola faqat kichik lotin harf, raqam va chiziqchadan iborat boʻlsin.'
  else if (products.some((p) => p.slug === d.slug && p.id !== d.id)) e.slug = 'Bu havola boshqa mahsulotda ishlatilgan.'
  if (!categories.some((c) => c.id === d.categoryId)) e.categoryId = 'Kategoriyani tanlang.'
  const price = parseMoney(d.price)
  if (price === null || price < 100) e.price = 'Narxni soʻmda, butun son qilib kiriting (kamida 100).'
  if (d.oldPrice.trim()) {
    const old = parseMoney(d.oldPrice)
    if (old === null || price === null || old <= price) e.oldPrice = 'Eski narx joriy narxdan katta boʻlishi kerak.'
  }
  const lead = Number(d.leadDays)
  if (!Number.isInteger(lead) || lead < 0 || lead > 60 || d.leadDays.trim() === '') e.leadDays = '0 dan 60 gacha butun son kiriting.'
  if (d.stock.trim() !== '' && (!/^\d+$/.test(d.stock.trim()) || Number(d.stock) > 100000)) e.stock = 'Omborni butun son qilib kiriting yoki boʻsh qoldiring.'
  if (d.sold.trim() !== '' && (!/^\d+$/.test(d.sold.trim()) || Number(d.sold) > 10000000)) e.sold = 'Sotilgan sonini butun son qilib kiriting yoki boʻsh qoldiring.'
  const pop = Number(d.popularity)
  if (!Number.isInteger(pop) || pop < 0 || pop > 100 || d.popularity.trim() === '') e.popularity = '0 dan 100 gacha butun son kiriting.'
  if (d.images.some((src) => src.trim() !== '' && !isImageSource(src.trim()))) e.images = 'Rasm havolasi https:// bilan boshlansin yoki rasm yuklang.'
  if (d.options.some((o) => !o.name.trim() || o.choices.length === 0 || o.choices.some((c) => !c.label.trim()))) e.options = 'Har bir parametrning nomi va kamida bitta varianti boʻlsin, variant nomi boʻsh boʻlmasin.'
  return e
}

/** Parametr va variant id’lari nomdan yasaladi; birinchi variant narxi doim 0. */
export function finalizeOptions(options: ProductOption[]): ProductOption[] {
  const optionIds = new Set<string>()
  return options.map((o) => {
    const id = uniqueSlug(o.name, optionIds, 'parametr')
    optionIds.add(id)
    const choiceIds = new Set<string>()
    const choices: OptionChoice[] = o.choices.map((c, i) => {
      const cid = uniqueSlug(c.label, choiceIds, 'variant')
      choiceIds.add(cid)
      return { id: cid, label: c.label.trim(), priceDelta: i === 0 ? 0 : Math.max(0, Math.round(Number(c.priceDelta) || 0)) }
    })
    return { id, name: o.name.trim(), choices }
  })
}

export function newProductId(slug: string, products: Product[]): string {
  return uniqueSlug(slug, products.flatMap((p) => [p.id, p.slug]), 'mahsulot')
}

export function draftToProduct(d: ProductDraft, existing: Product | undefined, products: Product[], now: Date): Product {
  const price = parseMoney(d.price) ?? 0
  const old = parseMoney(d.oldPrice)
  const tags = (existing?.tags ?? []).filter((t) => t !== 'yangi')
  if (d.isNew) tags.unshift('yangi')
  const product: Product = {
    id: existing?.id ?? newProductId(d.slug, products), slug: d.slug, categoryId: d.categoryId, name: d.name.trim(), price,
    unit: d.unit.trim() || 'dona', shortDescription: d.shortDescription.trim(), description: d.description.trim(),
    images: d.images.map((s) => s.trim()).filter(Boolean).slice(0, MAX_PRODUCT_IMAGES), availability: d.availability,
    leadDays: Number(d.leadDays), popularity: Number(d.popularity), createdAt: existing?.createdAt ?? now.toISOString(), tags,
    options: finalizeOptions(d.options), attributes: d.attributes.filter((a) => a.label.trim()).map((a) => ({ label: a.label.trim(), value: a.value.trim() })),
  }
  if (old !== null && old > price) product.oldPrice = old
  if (d.typeId) product.typeId = d.typeId
  if (d.stock.trim() !== '') product.stock = Number(d.stock)
  if (d.sold.trim() !== '' && Number(d.sold) > 0) product.sold = Number(d.sold)
  return product
}

export const duplicateProduct = (p: Product, products: Product[], now: Date): Product => {
  const slug = uniqueSlug(`${p.slug}-nusxa`, products.flatMap((x) => [x.id, x.slug]))
  return { ...JSON.parse(JSON.stringify(p)) as Product, id: slug, slug, name: `${p.name} (nusxa)`, createdAt: now.toISOString() }
}

export const autoSlug = (name: string): string => slugify(name)
export const todayKey = (now = new Date()): string => toDateKey(now)
