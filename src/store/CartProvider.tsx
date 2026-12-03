import { useEffect, useMemo, type ReactNode } from 'react'
import { addLine, changeSelection, clampToStock, lineKey, removeLine, resolveCart, roomFor, setQuantity, type CartItem } from '../domain/cart'
import { defaultSelection, isAvailable, resolveSelection } from '../domain/catalog'
import type { CartLine, Product, Selection } from '../domain/types'
import { isCart, isPromo } from '../services/guards'
import { useCatalog } from './CatalogProvider'
import { createStrictContext } from './createContext'
import { usePersistentState } from './usePersistentState'

interface CartValue {
  items: CartItem[]
  count: number
  promoCode: string | null
  /** Savatchaga yana nechta qoʻshish mumkin (ombor chegarasi bilan). */
  room: (product: Product) => number
  /** Hech narsa qoʻshilmasa (mavjud emas yoki ombor chegarasi) false qaytaradi; miqdor chegaradan oshsa, mavjud miqdorgacha qoʻshadi. */
  add: (product: Product, quantity?: number, selection?: Selection) => boolean
  setQuantity: (key: string, quantity: number) => void
  /** Qatorning variantini (oʻlcham, taʼm…) almashtiradi. */
  setSelection: (key: string, selection: Selection) => void
  remove: (key: string) => void
  clear: () => void
  setPromoCode: (code: string | null) => void
}

const [Provider, useCart] = createStrictContext<CartValue>('Cart')
export { useCart }

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useCatalog()
  const [lines, setLines] = usePersistentState<CartLine[]>('cart', isCart, [])
  const [promoCode, setPromoCode] = usePersistentState<string | null>('promo', isPromo, null)

  // Katalogdan olib tashlangan mahsulotlar savatchada qolib ketmasin; ombor kamaysa, miqdor moslashadi.
  useEffect(() => {
    const ids = new Set(products.map((p) => p.id))
    if (lines.some((l) => !ids.has(l.productId))) {
      setLines((current) => current.filter((l) => ids.has(l.productId)))
      return
    }
    const clamped = clampToStock(lines, products)
    if (clamped !== lines) setLines(clamped)
  }, [products, lines, setLines])

  const value = useMemo<CartValue>(() => {
    const items = resolveCart(lines, products)
    return {
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      promoCode,
      room: (product) => roomFor(product, lines),
      add(product, quantity = 1, selection = defaultSelection(product)) {
        if (!isAvailable(product)) return false
        const room = roomFor(product, lines)
        if (room <= 0) return false
        const line = { productId: product.id, quantity: Math.min(quantity, room), selection: resolveSelection(product, selection).selection }
        const key = lineKey(line.productId, line.selection)
        setLines((current) => addLine(current, line, Math.max(1, roomFor(product, current, key))))
        return true
      },
      setQuantity(key, quantity) {
        const line = lines.find((l) => lineKey(l.productId, l.selection) === key)
        const product = line && products.find((p) => p.id === line.productId)
        setLines((current) => setQuantity(current, key, quantity, product ? Math.max(1, roomFor(product, current, key)) : undefined))
      },
      setSelection(key, selection) {
        const line = lines.find((l) => lineKey(l.productId, l.selection) === key)
        const product = line && products.find((p) => p.id === line.productId)
        if (!line || !product) return
        const next = resolveSelection(product, selection).selection
        const newKey = lineKey(product.id, next)
        setLines((current) => changeSelection(current, key, next, Math.max(1, roomFor(product, current, newKey))))
      },
      remove: (key) => setLines((current) => removeLine(current, key)),
      clear() {
        setLines([])
        setPromoCode(null)
      },
      setPromoCode,
    }
  }, [lines, products, promoCode, setLines, setPromoCode])

  return <Provider value={value}>{children}</Provider>
}
