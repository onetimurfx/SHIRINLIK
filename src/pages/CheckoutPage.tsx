import { useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Navigate, useNavigate } from 'react-router-dom'
import { Field } from '../components/ui/Field'
import { Summary } from '../components/ui/Summary'
import { deliveryLabels, paymentLabels, shop } from '../config/shop'
import { calculateTotals } from '../domain/cart'
import { dateRange, slotsFor, validateCheckout, type FormErrors } from '../domain/checkout'
import { createOrder } from '../domain/orders'
import type { CheckoutForm } from '../domain/types'
import { useTitle } from '../hooks/useTitle'
import { formatDate, formatPrice } from '../lib/format'
import { useCart } from '../store/CartProvider'
import { useUser } from '../store/UserProvider'

function Choices<T extends string>({ legend, name, options, value, onChange, error }: {
  legend: string
  name: string
  options: { value: T; label: string }[]
  value: string
  onChange: (value: T) => void
  error?: string
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className={`chip whitespace-normal! ${value === o.value ? 'chip-active' : ''}`}>
            <input type="radio" className="sr-only" name={name} value={o.value} checked={value === o.value} aria-invalid={error ? true : undefined} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
      {error && <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-berry-600">{error}</p>}
    </fieldset>
  )
}

const toOptions = <T extends string>(labels: Record<T, string>) =>
  (Object.entries(labels) as [T, string][]).map(([value, label]) => ({ value, label }))

export function CheckoutPage() {
  const { items, promoCode, remove, setPromoCode } = useCart()
  const { profile, saveProfile, addOrder } = useUser()
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)
  const submitted = useRef(false)
  const orderable = items.filter((i) => i.available)
  const leadDays = Math.max(0, ...orderable.map((i) => (i.product.availability === 'preorder' ? Math.max(1, i.product.leadDays) : i.product.leadDays)))
  const range = dateRange(leadDays, new Date())
  const [form, setForm] = useState<CheckoutForm>(() => ({
    ...profile,
    method: 'delivery',
    date: range.min,
    slot: '',
    payment: 'cash',
    comment: '',
  }))
  const [errors, setErrors] = useState<FormErrors>({})
  const [remember, setRemember] = useState(true)
  useTitle('Buyurtma berish')

  if (orderable.length === 0 && !submitted.current) return <Navigate to="/savatcha" replace />

  const slots = slotsFor(form.date, new Date())
  const slot = slots.some((s) => s.id === form.slot) ? form.slot : (slots[0]?.id ?? '')
  const totals = calculateTotals(items, promoCode, form.method)

  const set = <K extends keyof CheckoutForm>(key: K, value: CheckoutForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (submitted.current) return
    const data = { ...form, slot }
    const now = new Date()
    const found = validateCheckout(data, leadDays, now)
    if (Object.keys(found).length > 0) {
      flushSync(() => setErrors(found))
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    submitted.current = true
    const order = createOrder(items, totals, promoCode, data, now)
    addOrder(order)
    if (remember)
      saveProfile({ name: order.form.name, phone: order.form.phone, address: order.form.address || profile.address })
    navigate(`/buyurtmalar/${order.id}`, { replace: true, state: { placed: true } })
    orderable.forEach((i) => remove(i.key))
    setPromoCode(null)
  }

  return (
    <div className="shell">
      <h1 className="mb-6 text-4xl text-berry-900 sm:text-6xl">Buyurtma berish</h1>
      <form ref={formRef} onSubmit={submit} noValidate className="grid items-start gap-5 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-4">
          <section className="card space-y-4 p-5 sm:p-7">
            <h2 className="text-2xl">Aloqa</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ism" name="name" autoComplete="name" maxLength={60} value={form.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
              <Field label="Telefon" name="phone" type="tel" autoComplete="tel" placeholder="+998 90 123 45 67" maxLength={22} value={form.phone} error={errors.phone} onChange={(e) => set('phone', e.target.value)} />
            </div>
          </section>

          <section className="card space-y-4 p-5 sm:p-7">
            <h2 className="text-2xl">Qabul qilish</h2>
            <Choices legend="Usul" name="method" options={toOptions(deliveryLabels)} value={form.method} onChange={(v) => set('method', v)} />
            {form.method === 'delivery' ? (
              <Field label="Manzil" name="address" autoComplete="street-address" placeholder="Tuman, koʻcha, uy, xonadon" maxLength={200} value={form.address} error={errors.address} onChange={(e) => set('address', e.target.value)} />
            ) : (
              <p className="rounded-2xl bg-berry-50 p-4 text-sm">{shop.pickupAddress}. {shop.workingHours}.</p>
            )}
            <div className="sm:max-w-xs">
              <Field label="Sana" name="date" type="date" min={range.min} max={range.max} value={form.date} error={errors.date} hint={leadDays > 0 ? `Savatchadagi mahsulot uchun eng yaqin sana: ${formatDate(range.min)}.` : undefined} onChange={(e) => set('date', e.target.value)} />
            </div>
            {slots.length > 0 ? (
              <Choices legend="Vaqt" name="slot" options={slots.map((s) => ({ value: s.id, label: s.label }))} value={slot} error={errors.slot} onChange={(v) => set('slot', v)} />
            ) : (
              <p className="text-sm font-medium text-berry-600">Bu kunga boʻsh vaqt qolmadi. Boshqa sanani tanlang.</p>
            )}
          </section>

          <section className="card space-y-4 p-5 sm:p-7">
            <h2 className="text-2xl">Toʻlov va izoh</h2>
            <Choices legend="Toʻlov turi" name="payment" options={toOptions(paymentLabels)} value={form.payment} onChange={(v) => set('payment', v)} />
            <Field multiline label="Izoh (ixtiyoriy)" name="comment" placeholder="Masalan, tortdagi tabrik yozuvi" maxLength={300} value={form.comment} onChange={(e) => set('comment', e.target.value)} />
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" className="size-5 shrink-0 accent-berry-600" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Aloqa maʼlumotlarimni profilga saqlash
            </label>
          </section>
        </div>

        <aside aria-label="Buyurtmangiz" className="glass space-y-4 rounded-[2rem] p-5 lg:sticky lg:top-24">
          <h2 className="text-2xl">Buyurtmangiz</h2>
          <ul className="space-y-2 text-sm">
            {orderable.map((i) => (
              <li key={i.key} className="flex justify-between gap-3">
                <span className="min-w-0">{i.product.name}{i.optionsLabel && ` (${i.optionsLabel})`} × {i.quantity}</span>
                <span className="shrink-0 font-semibold tabular-nums">{formatPrice(i.total)}</span>
              </li>
            ))}
          </ul>
          {items.length > orderable.length && <p className="text-sm text-berry-600">Mavjud boʻlmagan mahsulotlar buyurtmaga kirmaydi.</p>}
          <div className="border-t border-berry-200 pt-4">
            <Summary totals={totals} method={form.method} />
          </div>
          <button type="submit" className="btn btn-primary w-full">Buyurtmani tasdiqlash</button>
          <p className="text-xs text-muted">Demo rejim: toʻlov olinmaydi, maʼlumotlar faqat shu brauzerda saqlanadi.</p>
        </aside>
      </form>
    </div>
  )
}
