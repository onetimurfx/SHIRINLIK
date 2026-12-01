import { shop } from '../config/shop'
import { toDateKey } from '../lib/format'
import type { CheckoutForm } from './types'

export type FormErrors = Partial<Record<keyof CheckoutForm, string>>

/** “90 123 45 67” yoki “+998901234567” → “+998 90 123 45 67”. Notoʻgʻri boʻlsa null. */
export function normalizePhone(value: string): string | null {
  if (/[^\d\s()+-]/.test(value)) return null
  let digits = value.replace(/\D/g, '')
  if (digits.length === 9) digits = `998${digits}`
  const match = /^998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(digits)
  return match ? `+998 ${match[1]} ${match[2]} ${match[3]} ${match[4]}` : null
}

export function slotsFor(dateKey: string, now: Date) {
  if (dateKey !== toDateKey(now)) return [...shop.timeSlots]
  const earliest = now.getHours() + now.getMinutes() / 60 + shop.minNoticeHours
  return shop.timeSlots.filter((slot) => slot.startHour >= earliest)
}

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

export function dateRange(leadDays: number, now: Date): { min: string; max: string } {
  let first = addDays(now, leadDays)
  if (slotsFor(toDateKey(first), now).length === 0) first = addDays(first, 1)
  return { min: toDateKey(first), max: toDateKey(addDays(now, shop.maxDaysAhead)) }
}

export function validateCheckout(form: CheckoutForm, leadDays: number, now: Date): FormErrors {
  const errors: FormErrors = {}
  const range = dateRange(leadDays, now)
  if (form.name.trim().length < 2) errors.name = 'Ismingizni kiriting.'
  if (!normalizePhone(form.phone)) errors.phone = 'Telefon raqamini +998 90 123 45 67 koʻrinishida kiriting.'
  if (form.method === 'delivery' && form.address.trim().length < 8)
    errors.address = 'Koʻcha, uy va xonadonni toʻliq yozing.'
  if (!form.date || form.date < range.min || form.date > range.max) errors.date = 'Mavjud sanalardan birini tanlang.'
  else if (!slotsFor(form.date, now).some((s) => s.id === form.slot)) errors.slot = 'Qulay vaqtni tanlang.'
  return errors
}
