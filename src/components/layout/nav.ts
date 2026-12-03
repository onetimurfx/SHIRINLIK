import type { Features } from '../../domain/types'

export interface NavLink {
  to: string
  label: string
}

/** Yuqori menyu: faqat yoqilgan modullar koʻrinadi. */
export function navLinks(features: Features): NavLink[] {
  return [
    { to: '/', label: 'Bosh sahifa' },
    { to: '/katalog', label: 'Katalog' },
    ...(features.quickOrder ? [{ to: '/tezkor-buyurtma', label: 'Tezkor buyurtma' }] : []),
    ...(features.orders ? [{ to: '/buyurtmalar', label: 'Buyurtmalar' }] : []),
  ]
}
