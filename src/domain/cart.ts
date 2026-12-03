import { promoCodes, shop, type PromoCode } from '../config/shop'
import { isAvailable, maxQuantityFor, resolveSelection } from './catalog'
import type { CartLine, DeliveryMethod, Product, Selection, Totals } from './types'

export function lineKey(productId: string, selection: Selection): string {
  const parts = Object.keys(selection)
    .sort()
    .map((k) => `${k}=${selection[k]}`)
  return [productId, ...parts].join('|')
}

const clamp = (quantity: number, limit: number = shop.maxQuantity) => Math.min(limit, Math.max(1, Math.trunc(quantity)))

/** Mahsulotning savatchadagi umumiy miqdori (turli variantlar yigʻindisi); `exceptKey` qatori hisobga olinmaydi. */
export function quantityOf(lines: CartLine[], productId: string, exceptKey?: string): number {
  return lines
    .filter((l) => l.productId === productId && lineKey(l.productId, l.selection) !== exceptKey)
    .reduce((sum, l) => sum + l.quantity, 0)
}

/** Savatchaga yana qancha qoʻshish mumkin (ombor va umumiy chegara hisobga olinadi). */
export function roomFor(product: Product, lines: CartLine[], exceptKey?: string): number {
  return Math.max(0, maxQuantityFor(product) - quantityOf(lines, product.id, exceptKey))
}

export function addLine(lines: CartLine[], line: CartLine, limit: number = shop.maxQuantity): CartLine[] {
  const key = lineKey(line.productId, line.selection)
  const existing = lines.find((l) => lineKey(l.productId, l.selection) === key)
  if (!existing) return [...lines, { ...line, quantity: clamp(line.quantity, limit) }]
  return lines.map((l) => (l === existing ? { ...l, quantity: clamp(l.quantity + line.quantity, limit) } : l))
}

export function setQuantity(lines: CartLine[], key: string, quantity: number, limit: number = shop.maxQuantity): CartLine[] {
  return lines.map((l) => (lineKey(l.productId, l.selection) === key ? { ...l, quantity: clamp(quantity, limit) } : l))
}

/** Ombor kamaygan boʻlsa (admin oʻzgartirgan), savatchadagi miqdorlarni mavjud miqdorgacha kamaytiradi. Oʻzgarish boʻlmasa, xuddi shu massivni qaytaradi. */
export function clampToStock(lines: CartLine[], products: Product[]): CartLine[] {
  const byId = new Map(products.map((p) => [p.id, p]))
  const used = new Map<string, number>()
  let changed = false
  const next = lines.flatMap((l) => {
    const product = byId.get(l.productId)
    if (!product) return [l]
    const left = maxQuantityFor(product) - (used.get(l.productId) ?? 0)
    if (left <= 0) {
      // Mahsulot tugagan: qator qoladi (“mavjud emas” deb koʻrsatiladi), lekin miqdori 1 dan oshmaydi.
      if (l.quantity !== 1) changed = true
      return [{ ...l, quantity: 1 }]
    }
    const quantity = Math.min(l.quantity, left)
    if (quantity !== l.quantity) changed = true
    used.set(l.productId, (used.get(l.productId) ?? 0) + quantity)
    return [{ ...l, quantity }]
  })
  return changed ? next : lines
}

/** Qatorning variantini almashtiradi; xuddi shunday variantli qator bor boʻlsa, miqdorlar birlashadi. */
export function changeSelection(lines: CartLine[], key: string, selection: Selection, limit: number = shop.maxQuantity): CartLine[] {
  const current = lines.find((l) => lineKey(l.productId, l.selection) === key)
  if (!current) return lines
  const newKey = lineKey(current.productId, selection)
  if (newKey === key) return lines
  const twin = lines.find((l) => lineKey(l.productId, l.selection) === newKey)
  if (!twin) return lines.map((l) => (l === current ? { ...l, selection } : l))
  return lines.filter((l) => l !== current).map((l) => (l === twin ? { ...l, quantity: clamp(l.quantity + current.quantity, limit) } : l))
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
  /** Bu qator uchun eng koʻp miqdor (ombor boshqa variantlar bilan boʻlishiladi). */
  maxQuantity: number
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
        maxQuantity: Math.max(1, roomFor(product, lines, lineKey(line.productId, line.selection))),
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
