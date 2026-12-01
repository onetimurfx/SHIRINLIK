import { useEffect, useMemo, type ReactNode } from 'react'
import { addLine, removeLine, resolveCart, setQuantity, type CartItem } from '../domain/cart'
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
  /** Mahsulot mavjud boʻlmasa false qaytaradi. */
  add: (product: Product, quantity?: number, selection?: Selection) => boolean
  setQuantity: (key: string, quantity: number) => void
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

  // Katalogdan olib tashlangan mahsulotlar savatchada qolib ketmasin.
  useEffect(() => {
    const ids = new Set(products.map((p) => p.id))
    if (lines.some((l) => !ids.has(l.productId))) setLines((current) => current.filter((l) => ids.has(l.productId)))
  }, [products, lines, setLines])

  const value = useMemo<CartValue>(() => {
    const items = resolveCart(lines, products)
    return {
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      promoCode,
      add(product, quantity = 1, selection = defaultSelection(product)) {
        if (!isAvailable(product)) return false
        const line = { productId: product.id, quantity, selection: resolveSelection(product, selection).selection }
        setLines((current) => addLine(current, line))
        return true
      },
      setQuantity: (key, quantity) => setLines((current) => setQuantity(current, key, quantity)),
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
