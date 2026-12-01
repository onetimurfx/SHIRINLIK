import { promoCodes, shop, type PromoCode } from '../config/shop'
import { isAvailable, resolveSelection } from './catalog'
import type { CartLine, DeliveryMethod, Product, Selection, Totals } from './types'

export function lineKey(productId: string, selection: Selection): string {
  const parts = Object.keys(selection)
    .sort()
    .map((k) => `${k}=${selection[k]}`)
  return [productId, ...parts].join('|')
}

const clamp = (quantity: number) => Math.min(shop.maxQuantity, Math.max(1, Math.trunc(quantity)))

export function addLine(lines: CartLine[], line: CartLine): CartLine[] {
  const key = lineKey(line.productId, line.selection)
  const existing = lines.find((l) => lineKey(l.productId, l.selection) === key)
  if (!existing) return [...lines, { ...line, quantity: clamp(line.quantity) }]
  return lines.map((l) => (l === existing ? { ...l, quantity: clamp(l.quantity + line.quantity) } : l))
}

export function setQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  return lines.map((l) => (lineKey(l.productId, l.selection) === key ? { ...l, quantity: clamp(quantity) } : l))
}

export function removeLine(lines: CartLine[], key: string): CartLine[] {
  return lines.filter((l) => lineKey(l.productId, l.selection) !== key)
}

export interface CartItem {
  key: string
  product: Product
  selection: Selection
  optionsLabel: string
  unitPrice: number
  quantity: number
  total: number
  available: boolean
}

/** Savatcha faqat ID va sonni saqlaydi; narx har doim joriy katalogdan olinadi. */
export function resolveCart(lines: CartLine[], products: Product[]): CartItem[] {
  const byId = new Map(products.map((p) => [p.id, p]))
  return lines.flatMap((line) => {
    const product = byId.get(line.productId)
    if (!product) return []
    const { label, price } = resolveSelection(product, line.selection)
    return [
      {
        key: lineKey(line.productId, line.selection),
        product,
        selection: line.selection,
        optionsLabel: label,
        unitPrice: price,
        quantity: line.quantity,
        total: price * line.quantity,
        available: isAvailable(product),
      },
    ]
  })
}

export function findPromo(code: string | null): PromoCode | null {
  if (!code) return null
  return promoCodes.find((p) => p.code === code.trim().toUpperCase()) ?? null
}

export function calculateTotals(items: CartItem[], promoCode: string | null, method: DeliveryMethod): Totals {
  const subtotal = items.filter((i) => i.available).reduce((sum, i) => sum + i.total, 0)
  const promo = findPromo(promoCode)
  const discount = promo ? Math.round((subtotal * promo.percent) / 100) : 0
  const afterDiscount = subtotal - discount
  const free = method === 'pickup' || subtotal === 0 || afterDiscount >= shop.freeDeliveryFrom
  const delivery = free ? 0 : shop.deliveryFee
  return { subtotal, discount, delivery, total: afterDiscount + delivery }
}
