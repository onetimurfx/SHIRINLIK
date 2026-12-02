import type { Category, Discount } from '../../domain/types'
import { slugify } from '../../lib/slug'

export interface CategoryDraft { id: string | null; name: string; slug: string; description: string; image: string; visible: boolean }

export function validateCategory(d: CategoryDraft, categories: Category[]): Partial<Record<'name' | 'slug', string>> {
  const e: Partial<Record<'name' | 'slug', string>> = {}
  if (d.name.trim().length < 2) e.name = 'Kategoriya nomini kiriting.'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) e.slug = 'Havola faqat kichik lotin harf, raqam va chiziqchadan iborat boʻlsin.'
  else if (categories.some((c) => c.slug === d.slug && c.id !== d.id)) e.slug = 'Bu havola boshqa kategoriyada ishlatilgan.'
  return e
}

export const categoryId = (slug: string, categories: Category[]): string => {
  const taken = new Set(categories.map((c) => c.id))
  if (!taken.has(slug)) return slug
  for (let i = 2; ; i += 1) if (!taken.has(`${slug}-${i}`)) return `${slug}-${i}`
}

export const autoCategorySlug = slugify

export interface BannerDraft { id: string | null; title: string; subtitle: string; image: string; buttonLabel: string; buttonLink: string; active: boolean }

export function validateBanner(d: BannerDraft): Partial<Record<'title' | 'buttonLink', string>> {
  const e: Partial<Record<'title' | 'buttonLink', string>> = {}
  if (d.title.trim().length < 2) e.title = 'Banner sarlavhasini kiriting.'
  if (!(d.buttonLink.startsWith('/') || /^https?:\/\//i.test(d.buttonLink))) e.buttonLink = 'Havola / bilan (sayt ichida) yoki https:// bilan boshlansin.'
  return e
}

export interface DiscountDraft { id: string | null; name: string; percent: string; scope: Discount['scope']; targetIds: string[]; active: boolean; startsAt: string; endsAt: string }

export function validateDiscount(d: DiscountDraft): Partial<Record<'name' | 'percent' | 'targets' | 'endsAt', string>> {
  const e: Partial<Record<'name' | 'percent' | 'targets' | 'endsAt', string>> = {}
  if (d.name.trim().length < 2) e.name = 'Chegirma nomini kiriting.'
  const p = Number(d.percent)
  if (!Number.isInteger(p) || p < 1 || p > 90 || d.percent.trim() === '') e.percent = 'Foizni 1 dan 90 gacha butun son qilib kiriting.'
  if (d.scope !== 'all' && d.targetIds.length === 0) e.targets = d.scope === 'category' ? 'Kamida bitta kategoriya tanlang.' : 'Kamida bitta mahsulot tanlang.'
  if (d.startsAt && d.endsAt && d.endsAt < d.startsAt) e.endsAt = 'Tugash sanasi boshlanish sanasidan oldin boʻlmasin.'
  return e
}

export type DiscountStatus = 'live' | 'scheduled' | 'expired' | 'off'

export function discountStatus(d: Discount, today: string): DiscountStatus {
  if (!d.active) return 'off'
  if (d.endsAt && today > d.endsAt) return 'expired'
  if (d.startsAt && today < d.startsAt) return 'scheduled'
  return 'live'
}

export const discountStatusLabel: Record<DiscountStatus, string> = { live: 'Amalda', scheduled: 'Rejalashtirilgan', expired: 'Muddati tugagan', off: 'Oʻchiq' }
