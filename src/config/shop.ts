import type { DeliveryMethod, OrderStatus, PaymentMethod } from '../domain/types'

export const shop = {
  name: 'SHIRINLIK',
  deliveryFee: 25_000,
  freeDeliveryFrom: 350_000,
  maxQuantity: 20,
  /** Buyurtma qabul qilingandan keyin eng yaqin yetkazish vaqtigacha, soatda. */
  minNoticeHours: 2,
  maxDaysAhead: 30,
  pickupAddress: 'Toshkent shahri, SHIRINLIK namunaviy doʻkoni',
  workingHours: 'Har kuni 9:00–21:00',
  timeSlots: [
    { id: '10-13', label: '10:00–13:00', startHour: 10 },
    { id: '13-16', label: '13:00–16:00', startHour: 13 },
    { id: '16-19', label: '16:00–19:00', startHour: 16 },
    { id: '19-21', label: '19:00–21:00', startHour: 19 },
  ],
} as const

export interface PromoCode {
  code: string
  percent: number
  description: string
}

export const promoCodes: PromoCode[] = [
  { code: 'SHIRIN10', percent: 10, description: 'Barcha mahsulotlarga 10% chegirma' },
]

export const deliveryLabels: Record<DeliveryMethod, string> = {
  delivery: 'Yetkazib berish',
  pickup: 'Olib ketish',
}

export const paymentLabels: Record<PaymentMethod, string> = {
  cash: 'Naqd pul',
  card_on_delivery: 'Qabul qilganda karta orqali',
}

export const statusLabels: Record<OrderStatus, string> = {
  new: 'Qabul qilindi',
  preparing: 'Tayyorlanmoqda',
  delivering: 'Yoʻlda',
  completed: 'Yakunlangan',
  cancelled: 'Bekor qilingan',
}
