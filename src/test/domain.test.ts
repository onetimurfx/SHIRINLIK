import { describe, expect, it } from 'vitest'
import { shop } from '../config/shop'
import { addLine, calculateTotals, lineKey, resolveCart, setQuantity } from '../domain/cart'
import { discountPercent, filterProducts, sortProducts, visibleProducts } from '../domain/catalog'
import { dateRange, normalizePhone, slotsFor, validateCheckout } from '../domain/checkout'
import { createOrder } from '../domain/orders'
import { searchProducts } from '../domain/search'
import type { CheckoutForm } from '../domain/types'
import { formatPrice, imageUrl } from '../lib/format'
import { staticCatalog } from '../services/catalogRepository'

const { products } = staticCatalog
const byId = (id: string) => products.find((p) => p.id === id)!
const cake = byId('olchali-shokoladli-tort')
const croissant = byId('sariyogli-kruassan')
const soldOut = byId('makaron-minorasi')
const noon = new Date(2026, 11, 1, 12, 0)

describe('katalog', () => {
  it('yashirilgan kategoriya mahsulotlarini koʻrsatmaydi', () => {
    const catalog = {
      products,
      categories: staticCatalog.categories.map((c) => (c.id === 'tortlar' ? { ...c, visible: false } : c)),
    }
    expect(visibleProducts(catalog).some((p) => p.categoryId === 'tortlar')).toBe(false)
    expect(searchProducts(catalog, 'tort').some((p) => p.categoryId === 'tortlar')).toBe(false)
  })

  it('filtrlaydi va saralaydi', () => {
    const list = filterProducts(products, { onlyAvailable: true, onlyDiscounted: true })
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((p) => discountPercent(p) > 0 && p.availability !== 'out_of_stock')).toBe(true)
    const prices = sortProducts(products, 'price_asc').map((p) => p.price)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })

  it('qidiruv apostrof turini farqlamaydi', () => {
    for (const q of ['boʻlakli', "bo'lakli", 'bo‘lakli', 'BOLAKLI']) {
      expect(searchProducts(staticCatalog, q).map((p) => p.id)).toContain('shokolad-bolakli-pechenye')
    }
  })

  it('qidiruv barcha soʻzlarni talab qiladi', () => {
    expect(searchProducts(staticCatalog, 'pista asal')[0]?.id).toBe('pistali-paxlava')
    expect(searchProducts(staticCatalog, 'pista qwerty')).toEqual([])
    expect(searchProducts(staticCatalog, '   ')).toEqual([])
  })
})

describe('savatcha', () => {
  it('bir xil variantni birlashtiradi, boshqasini alohida saqlaydi', () => {
    let lines = addLine([], { productId: cake.id, selection: { size: '1kg' }, quantity: 1 })
    lines = addLine(lines, { productId: cake.id, selection: { size: '1kg' }, quantity: 2 })
    lines = addLine(lines, { productId: cake.id, selection: { size: '2kg' }, quantity: 1 })
    expect(lines.map((l) => l.quantity)).toEqual([3, 1])
  })

  it('sonni chegarada ushlab turadi', () => {
    const lines = addLine([], { productId: cake.id, selection: {}, quantity: 999 })
    expect(lines[0]?.quantity).toBe(shop.maxQuantity)
    expect(setQuantity(lines, lineKey(cake.id, {}), 0)[0]?.quantity).toBe(1)
  })

  it('variant narxini qoʻshadi va oʻchirilgan mahsulotni tashlab yuboradi', () => {
    const items = resolveCart(
      [
        { productId: cake.id, selection: { size: '2kg' }, quantity: 1 },
        { productId: 'yoq', selection: {}, quantity: 1 },
      ],
      products,
    )
    expect(items).toHaveLength(1)
    expect(items[0]?.unitPrice).toBe(cake.price + 250_000)
  })

  it('yetkazish, promokod va mavjud boʻlmagan mahsulotni hisoblaydi', () => {
    const items = resolveCart(
      [
        { productId: croissant.id, selection: {}, quantity: 2 },
        { productId: soldOut.id, selection: {}, quantity: 1 },
      ],
      products,
    )
    const subtotal = croissant.price * 2
    expect(calculateTotals(items, ' shirin10 ', 'delivery')).toEqual({
      subtotal,
      discount: subtotal / 10,
      delivery: shop.deliveryFee,
      total: subtotal * 0.9 + shop.deliveryFee,
    })
    expect(calculateTotals(items, 'XATO', 'pickup')).toEqual({ subtotal, discount: 0, delivery: 0, total: subtotal })
  })

  it('bepul yetkazish chegirmadan keyingi summaga qarab beriladi', () => {
    const items = resolveCart([{ productId: cake.id, selection: { size: '1-5kg' }, quantity: 1 }], products)
    expect(calculateTotals(items, null, 'delivery').delivery).toBe(0)
    expect(calculateTotals(items, 'SHIRIN10', 'delivery').delivery).toBe(0)
    const small = resolveCart([{ productId: cake.id, selection: { size: '1kg' }, quantity: 1 }], products)
    expect(calculateTotals(small, null, 'delivery').delivery).toBe(shop.deliveryFee)
  })
})

describe('buyurtma', () => {
  const form: CheckoutForm = {
    name: 'Aziza',
    phone: '90 123 45 67',
    method: 'delivery',
    address: 'Chilonzor, 5-mavze, 12-uy',
    date: '2026-12-02',
    slot: '10-13',
    payment: 'cash',
    comment: '',
  }

  it('telefon raqamini bir xil koʻrinishga keltiradi', () => {
    expect(normalizePhone('90 123 45 67')).toBe('+998 90 123 45 67')
    expect(normalizePhone('+998(90)123-45-67')).toBe('+998 90 123 45 67')
    expect(normalizePhone('12345')).toBeNull()
    expect(normalizePhone('90abc1234567')).toBeNull()
  })

  it('oʻtib ketgan vaqt oraliqlarini yashiradi', () => {
    expect(slotsFor('2026-12-01', noon).map((s) => s.id)).toEqual(['16-19', '19-21'])
    expect(slotsFor('2026-12-02', noon)).toHaveLength(shop.timeSlots.length)
  })

  it('kechqurun eng yaqin sana ertaga oʻtadi', () => {
    expect(dateRange(0, new Date(2026, 11, 1, 20, 0)).min).toBe('2026-12-02')
    expect(dateRange(3, noon).min).toBe('2026-12-04')
    expect(dateRange(0, new Date(2026, 11, 31, 23, 0)).min).toBe('2027-01-01')
  })

  it('formani tekshiradi', () => {
    expect(validateCheckout(form, 0, noon)).toEqual({})
    expect(Object.keys(validateCheckout({ ...form, name: '', phone: '1', address: '' }, 0, noon))).toEqual([
      'name',
      'phone',
      'address',
    ])
    expect(validateCheckout({ ...form, method: 'pickup', address: '' }, 0, noon)).toEqual({})
    expect(validateCheckout(form, 3, noon).date).toBeDefined()
    expect(validateCheckout({ ...form, date: '2026-12-01' }, 0, noon).slot).toBeDefined()
  })

  it('buyurtmada narx saqlanadi, mavjud boʻlmagan mahsulot kirmaydi', () => {
    const items = resolveCart(
      [
        { productId: croissant.id, selection: {}, quantity: 1 },
        { productId: soldOut.id, selection: {}, quantity: 1 },
      ],
      products,
    )
    const order = createOrder(items, calculateTotals(items, null, 'pickup'), null, { ...form, method: 'pickup' }, noon)
    expect(order.items).toHaveLength(1)
    expect(order.items[0]?.unitPrice).toBe(croissant.price)
    expect(order.form).toMatchObject({ phone: '+998 90 123 45 67', address: '' })
  })
})

describe('format', () => {
  it('narx va rasm manzillari', () => {
    expect(formatPrice(1_450_000).replace(/ /g, ' ')).toBe('1 450 000 soʻm')
    expect(imageUrl('https://images.unsplash.com/photo-1', 400)).toContain('w=400')
    expect(imageUrl('./images/tort.jpg', 400)).toBe('./images/tort.jpg')
  })
})
