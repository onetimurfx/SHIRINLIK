import { calculateTotals, type CartItem } from './cart'
import { validateCheckout, type FormErrors } from './checkout'
import { createOrder } from './orders'
import type { CheckoutForm, Order } from './types'

/** Tezkor buyurtma faqat doʻkondan olib ketish uchun: manzil va onlayn toʻlov yoʻq. */
export type QuickForm = Pick<CheckoutForm, 'name' | 'phone' | 'date' | 'slot' | 'comment'>

export const toCheckoutForm = (form: QuickForm): CheckoutForm => ({
  ...form,
  method: 'pickup',
  address: '',
  payment: 'cash',
})

/** Tanlangan mahsulotlar orasida eng uzoq tayyorlanadiganining kuni. */
export function quickLeadDays(items: CartItem[]): number {
  return Math.max(
    0,
    ...items.filter((i) => i.available).map((i) => (i.product.availability === 'preorder' ? Math.max(1, i.product.leadDays) : i.product.leadDays)),
  )
}

export interface QuickErrors extends FormErrors {
  items?: string
}

export function validateQuickOrder(items: CartItem[], form: QuickForm, now: Date): QuickErrors {
  const errors: QuickErrors = validateCheckout(toCheckoutForm(form), quickLeadDays(items), now)
  if (!items.some((i) => i.available && i.quantity >= 1)) errors.items = 'Kamida bitta mahsulot tanlang.'
  return errors
}

export function createQuickOrder(items: CartItem[], form: QuickForm, now: Date): Order {
  const orderable = items.filter((i) => i.available)
  return { ...createOrder(orderable, calculateTotals(orderable, null, 'pickup'), null, toCheckoutForm(form), now), source: 'quick' }
}
