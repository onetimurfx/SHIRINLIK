import { describe, expect, it } from 'vitest'
import { addLine, calculateTotals, changeSelection, clampToStock, lineKey, resolveCart, roomFor, setQuantity } from '../domain/cart'
import { bestSellers, isAvailable, lowStock, maxQuantityFor, salesCounts, searchByName, sortProducts } from '../domain/catalog'
import { createQuickOrder, validateQuickOrder, type QuickForm } from '../domain/quickOrder'
import { dateRange, slotsFor } from '../domain/checkout'
import type { CartLine, Order, Product } from '../domain/types'
import { toDateKey } from '../lib/format'
import { advance, clampDelta, copiesFor, isUserScroll, wrapScroll } from '../lib/marquee'
import { staticCatalog } from '../services/catalogRepository'

const { products } = staticCatalog
const byId = (id: string) => products.find((p) => p.id === id)!
const croissant = byId('sariyogli-kruassan') // ombor 12
const cake = byId('olchali-shokoladli-tort') // ombor 6, oʻlcham varianti
const soldOut = byId('makaron-minorasi')
const noon = new Date(2026, 11, 1, 12, 0)
const line = (p: Product, quantity: number, selection: CartLine['selection'] = {}): CartLine => ({ productId: p.id, selection, quantity })

describe('ombor chegarasi', () => {
  it('mavjudlik va chegara ombordan olinadi', () => {
    expect(isAvailable(croissant)).toBe(true)
    expect(isAvailable({ ...croissant, stock: 0 })).toBe(false)
    expect(isAvailable(soldOut)).toBe(false)
    expect(maxQuantityFor(croissant)).toBe(12)
    expect(maxQuantityFor({ ...croissant, stock: undefined })).toBe(20)
    expect(maxQuantityFor({ ...croissant, stock: 500 })).toBe(20)
  })
  it('qo‘shish ombordan oshmaydi', () => {
    const lines = addLine([], line(croissant, 50), roomFor(croissant, []))
    expect(lines[0]?.quantity).toBe(12)
    expect(roomFor(croissant, lines)).toBe(0)
    expect(setQuantity(lines, lineKey(croissant.id, {}), 99, 12)[0]?.quantity).toBe(12)
  })
  it('ombor turli variantlar orasida boʻlishiladi', () => {
    const lines = [line(cake, 4, { size: 'a' }), line(cake, 2, { size: 'b' })]
    expect(roomFor(cake, lines)).toBe(0)
    expect(roomFor(cake, lines, lineKey(cake.id, { size: 'a' }))).toBe(4)
  })
  it('admin omborni kamaytirsa, savatcha mavjud miqdorgacha qisqaradi', () => {
    const lines = [line(croissant, 10)]
    const next = clampToStock(lines, [{ ...croissant, stock: 3 }])
    expect(next[0]?.quantity).toBe(3)
    expect(clampToStock(lines, products)).toBe(lines)
  })
  it('variant almashtirilganda bir xil qatorlar birlashadi', () => {
    const optionId = cake.options[0]!.id
    const [first, second] = cake.options[0]!.choices
    const lines = [line(cake, 1, { [optionId]: first!.id }), line(cake, 2, { [optionId]: second!.id })]
    const merged = changeSelection(lines, lineKey(cake.id, { [optionId]: second!.id }), { [optionId]: first!.id }, 6)
    expect(merged).toHaveLength(1)
    expect(merged[0]?.quantity).toBe(3)
  })
  it('“oz qoldi” faqat kam omborda', () => {
    expect(lowStock({ ...croissant, stock: 3 })).toBe(3)
    expect(lowStock(croissant)).toBeNull()
  })
  it('jami avtomatik hisoblanadi, mavjud boʻlmagan qator qoʻshilmaydi', () => {
    const items = resolveCart([line(croissant, 3), line(soldOut, 1)], products)
    expect(calculateTotals(items, null, 'pickup').subtotal).toBe(croissant.price * 3)
  })
})

describe('qidiruv (faqat nom boʻyicha)', () => {
  it('nom boʻyicha topadi, tavsif boʻyicha emas', () => {
    expect(searchByName(products, 'paxlava').map((p) => p.id)).toContain('pistali-paxlava')
    expect(searchByName(products, 'PAXLAVA')).toHaveLength(searchByName(products, 'paxlava').length)
    expect(searchByName(products, 'qwerty')).toEqual([])
  })
  it('boʻsh soʻrov hammasini qaytaradi; barcha soʻzlar nomda boʻlishi kerak', () => {
    expect(searchByName(products, '  ')).toHaveLength(products.length)
    expect(searchByName(products, 'pistali paxlava').map((p) => p.id)).toEqual(['pistali-paxlava'])
    expect(searchByName(products, 'pistali kruassan')).toEqual([])
  })
})

describe('sotuv statistikasi faqat haqiqiy', () => {
  const order = (productId: string, quantity: number, status: Order['status'] = 'new'): Order => ({
    id: 'SH-T', createdAt: noon.toISOString(), status, promoCode: null,
    totals: { subtotal: 0, discount: 0, delivery: 0, total: 0 },
    form: { name: 'A', phone: '+998 90 123 45 67', method: 'pickup', address: '', date: '2026-12-02', slot: 'x', payment: 'cash', comment: '' },
    items: [{ productId, slug: productId, name: 'x', image: '', selection: {}, optionsLabel: '', unitPrice: 1, quantity }],
  })
  it('sotuv boʻlmasa, “eng koʻp sotilganlar” boʻsh (soxta raqam yoʻq)', () => {
    expect(bestSellers(products, [])).toEqual([])
  })
  it('adminda kiritilgan `sold` va bekor qilinmagan buyurtmalar hisoblanadi', () => {
    const withSold = products.map((p) => (p.id === cake.id ? { ...p, sold: 5 } : p))
    const counts = salesCounts(withSold, [order(croissant.id, 3), order(croissant.id, 9, 'cancelled')])
    expect(counts.get(cake.id)).toBe(5)
    expect(counts.get(croissant.id)).toBe(3)
    expect(bestSellers(withSold, [order(croissant.id, 3)]).map((p) => p.id)).toEqual([cake.id, croissant.id])
    expect(sortProducts(withSold, 'sold', [order(croissant.id, 3)])[0]?.id).toBe(cake.id)
  })
})

describe('tezkor buyurtma', () => {
  const range = dateRange(0, noon)
  const form: QuickForm = { name: 'Aziza', phone: '90 123 45 67', date: range.min, slot: slotsFor(range.min, noon)[0]!.id, comment: ' qutiga ' }
  const items = resolveCart([line(croissant, 2)], products)
  it('mahsulotsiz yoki ismsiz buyurtma rad etiladi', () => {
    expect(validateQuickOrder([], form, noon).items).toBeDefined()
    expect(validateQuickOrder(items, { ...form, name: '' }, noon).name).toBeDefined()
    expect(validateQuickOrder(items, { ...form, phone: '12' }, noon).phone).toBeDefined()
    expect(validateQuickOrder(items, { ...form, date: '2000-01-01' }, noon).date).toBeDefined()
  })
  it('toʻgʻri maʼlumot xatosiz oʻtadi (manzil talab qilinmaydi)', () => {
    expect(validateQuickOrder(items, form, noon)).toEqual({})
  })
  it('buyurtma “quick”, olib ketish, yetkazish haqi yoʻq', () => {
    const order = createQuickOrder(items, form, noon)
    expect(order.source).toBe('quick')
    expect(order.form).toMatchObject({ method: 'pickup', address: '', phone: '+998 90 123 45 67', comment: 'qutiga' })
    expect(order.totals).toMatchObject({ delivery: 0, discount: 0, total: croissant.price * 2 })
    expect(order.promoCode).toBeNull()
  })
  it('bugungi kunda vaqtlar tugagan boʻlsa, sana ertangi kunga oʻtadi', () => {
    const late = new Date(2026, 11, 1, 22, 0)
    expect(dateRange(0, late).min).toBe(toDateKey(new Date(2026, 11, 2)))
  })
})

describe('lenta yordamchilari', () => {
  it('nusxalar soni oyna kengligiga qarab, chegarada', () => {
    expect(copiesFor(400, 1000)).toBe(3)
    expect(copiesFor(1400, 700)).toBe(4)
    expect(copiesFor(100000, 10)).toBe(12)
    expect(copiesFor(0, 0)).toBe(3)
  })
  it('joy har doim [davr, 2·davr) ichida: sakrash yoʻq', () => {
    expect(wrapScroll(1000, 1000)).toBe(1000)
    expect(wrapScroll(999, 1000)).toBe(1999)
    expect(wrapScroll(2000, 1000)).toBe(1000)
    expect(wrapScroll(-50, 1000)).toBe(1950)
    expect(wrapScroll(1500, 0)).toBe(1500)
  })
  it('chapdan oʻngga: scrollLeft kamayadi, chegarada aylanadi', () => {
    expect(advance(1500, 1, 30, 1000)).toBe(1470)
    expect(advance(1000, 1, 30, 1000)).toBe(1970)
  })
  it('kadr qadami cheklanadi, qoʻlda surish aniqlanadi', () => {
    expect(clampDelta(5)).toBe(0.05)
    expect(clampDelta(-1)).toBe(0)
    expect(isUserScroll(1200, 1199.6)).toBe(false)
    expect(isUserScroll(1200, 1100)).toBe(true)
  })
})
