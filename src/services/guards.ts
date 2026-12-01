import { deliveryLabels, paymentLabels, statusLabels } from '../config/shop'
import type { CartLine, Order, Profile } from '../domain/types'
import type { Guard } from './storage'

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isString = (v: unknown): v is string => typeof v === 'string'
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isStringRecord = (v: unknown) => isRecord(v) && Object.values(v).every(isString)
const arrayOf =
  <T>(guard: Guard<T>): Guard<T[]> =>
  (v: unknown): v is T[] =>
    Array.isArray(v) && v.every(guard)

const isCartLine = (v: unknown): v is CartLine =>
  isRecord(v) && isString(v.productId) && isStringRecord(v.selection) && isNumber(v.quantity) && v.quantity >= 1

const isOrder = (v: unknown): v is Order => {
  if (!isRecord(v) || !isRecord(v.form) || !isRecord(v.totals)) return false
  const { form, totals } = v
  return (
    isString(v.id) &&
    isString(v.createdAt) &&
    isString(v.status) &&
    Object.hasOwn(statusLabels, v.status) &&
    ['subtotal', 'discount', 'delivery', 'total'].every((k) => isNumber(totals[k])) &&
    ['name', 'phone', 'address', 'date', 'slot', 'comment'].every((k) => isString(form[k])) &&
    Object.hasOwn(deliveryLabels, String(form.method)) &&
    Object.hasOwn(paymentLabels, String(form.payment)) &&
    Array.isArray(v.items) &&
    v.items.every(
      (i) =>
        isRecord(i) &&
        ['productId', 'slug', 'name', 'image', 'optionsLabel'].every((k) => isString(i[k])) &&
        isStringRecord(i.selection) &&
        isNumber(i.unitPrice) &&
        isNumber(i.quantity),
    )
  )
}

export const isCart = arrayOf(isCartLine)
export const isOrderList = arrayOf(isOrder)
export const isStringList = arrayOf(isString)
export const isPromo = (v: unknown): v is string | null => v === null || isString(v)
export const isProfile = (v: unknown): v is Profile =>
  isRecord(v) && isString(v.name) && isString(v.phone) && isString(v.address)
