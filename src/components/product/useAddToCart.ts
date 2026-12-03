import { isAvailable, maxQuantityFor } from '../../domain/catalog'
import type { Product, Selection } from '../../domain/types'
import { useCart } from '../../store/CartProvider'
import { useToast } from '../../store/ToastProvider'

export function useAddToCart() {
  const { add, room } = useCart()
  const toast = useToast()
  return (product: Product, quantity = 1, selection?: Selection) => {
    const left = room(product)
    if (!add(product, quantity, selection)) {
      toast(isAvailable(product) ? `Omborda ${maxQuantityFor(product)} ${product.unit} bor, hammasi savatchada` : `${product.name} hozircha mavjud emas`)
      return
    }
    if (quantity > left) toast(`Omborda yetarli emas: ${left} ${product.unit} qoʻshildi`, { label: 'Koʻrish', to: '/savatcha' })
    else toast(`${product.name} savatchaga qoʻshildi`, { label: 'Koʻrish', to: '/savatcha' })
  }
}
