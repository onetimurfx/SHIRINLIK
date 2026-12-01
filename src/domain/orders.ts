import { normalizePhone } from './checkout'
import type { CartItem } from './cart'
import type { CheckoutForm, Order, Totals } from './types'

export function createOrder(
  items: CartItem[],
  totals: Totals,
  promoCode: string | null,
  form: CheckoutForm,
  now: Date,
): Order {
  return {
    id: `SH-${now.getTime().toString(36).toUpperCase()}`,
    createdAt: now.toISOString(),
    status: 'new',
    totals,
    promoCode,
    form: {
      ...form,
      name: form.name.trim(),
      phone: normalizePhone(form.phone) ?? form.phone,
      address: form.method === 'delivery' ? form.address.trim() : '',
      comment: form.comment.trim(),
    },
    items: items
      .filter((i) => i.available)
      .map((i) => ({
        productId: i.product.id,
        slug: i.product.slug,
        name: i.product.name,
        image: i.product.images[0] ?? '',
        selection: i.selection,
        optionsLabel: i.optionsLabel,
        unitPrice: i.unitPrice,
        quantity: i.quantity,
      })),
  }
}

export const canCancel = (order: Order): boolean => order.status === 'new'
