import type { Product, Selection } from '../../domain/types'
import { useCart } from '../../store/CartProvider'
import { useToast } from '../../store/ToastProvider'

export function useAddToCart() {
  const { add } = useCart()
  const toast = useToast()
  return (product: Product, quantity?: number, selection?: Selection) => {
    if (add(product, quantity, selection)) toast(`${product.name} savatchaga qoʻshildi`, { label: 'Koʻrish', to: '/savatcha' })
  }
}
