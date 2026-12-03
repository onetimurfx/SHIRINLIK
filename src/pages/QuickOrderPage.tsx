import { CircleAlert, Search, Store, X, Zap } from 'lucide-react'
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Field } from '../components/ui/Field'
import { Photo } from '../components/ui/Photo'
import { QuantityStepper } from '../components/ui/QuantityStepper'
import { Summary } from '../components/ui/Summary'
import { shop } from '../config/shop'
import { addLine, calculateTotals, changeSelection, lineKey, removeLine, resolveCart, roomFor, setQuantity } from '../domain/cart'
import { defaultSelection, isAvailable, maxQuantityFor, searchByName, sortProducts } from '../domain/catalog'
import { dateRange, slotsFor } from '../domain/checkout'
import { createQuickOrder, quickLeadDays, validateQuickOrder, type QuickErrors, type QuickForm } from '../domain/quickOrder'
import type { CartLine, Product, Selection } from '../domain/types'
import { useTitle } from '../hooks/useTitle'
import { formatDate, formatPrice } from '../lib/format'
import { useCatalog } from '../store/CatalogProvider'
import { useUser } from '../store/UserProvider'

/**
 * Tezkor buyurtma: savatchasiz, bir sahifada. Faqat doʻkondan olib ketish.
 * Savatcha bilan farqi: mahsulotlar shu sahifada tanlanadi, yetkazib berish va toʻlov tanlovi yoʻq.
 */
export function QuickOrderPage() {
  const { products } = useCatalog()
  const { profile, saveProfile, addOrder, orders } = useUser()
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)
  const submitted = useRef(false)
  const [lines, setLines] = useState<CartLine[]>([])
  const [search, setSearch] = useState('')
  const [step, setStep] = useState<'form' | 'review'>('form')
  const [errors, setErrors] = useState<QuickErrors>({})
  const [remember, setRemember] = useState(true)
  const [form, setForm] = useState<QuickForm>(() => ({ name: profile.name, phone: profile.phone, date: '', slot: '', comment: '' }))
  useTitle('Tezkor buyurtma')

  const items = useMemo(() => resolveCart(lines, products), [lines, products])
  const orderable = items.filter((i) => i.available)
  const now = new Date()
  const range = dateRange(quickLeadDays(items), now)
  const date = form.date && form.date >= range.min && form.date <= range.max ? form.date : range.min
  const slots = slotsFor(date, now)
  const slot = slots.some((s) => s.id === form.slot) ? form.slot : (slots[0]?.id ?? '')
  const data: QuickForm = { ...form, date, slot }
  const totals = calculateTotals(orderable, null, 'pickup')
  const slotLabel = slots.find((s) => s.id === slot)?.label ?? slot
  const shown = searchByName(sortProducts(products, 'popular', orders), search)

  const lineOf = (product: Product) => lines.find((l) => l.productId === product.id)
  const pick = (product: Product) => {
    if (!isAvailable(product) || roomFor(product, lines) <= 0) return
    setLines((current) => addLine(current, { productId: product.id, selection: defaultSelection(product), quantity: 1 }, Math.max(1, roomFor(product, current))))
    setErrors((e) => ({ ...e, items: undefined }))
  }
  const change = (product: Product, line: CartLine, quantity: number) => {
    const key = lineKey(line.productId, line.selection)
    setLines((current) => (quantity < 1 ? removeLine(current, key) : setQuantity(current, key, quantity, Math.max(1, roomFor(product, current, key)))))
  }
  const choose = (line: CartLine, selection: Selection) =>
    setLines((current) => changeSelection(current, lineKey(line.productId, line.selection), selection))
  const set = <K extends keyof QuickForm>(key: K, value: QuickForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const review = (event: FormEvent) => {
    event.preventDefault()
    const found = validateQuickOrder(items, data, new Date())
    if (Object.keys(found).length > 0) {
      flushSync(() => setErrors(found))
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus()
      return
    }
    setForm(data)
    setStep('review')
    window.scrollTo({ top: 0 })
  }

  const confirm = () => {
    if (submitted.current) return
    const stamp = new Date()
    const found = validateQuickOrder(items, data, stamp)
    if (Object.keys(found).length > 0) {
      setErrors(found)
      setStep('form')
      return
    }
    submitted.current = true
    const order = createQuickOrder(items, data, stamp)
    addOrder(order)
    if (remember) saveProfile({ name: order.form.name, phone: order.form.phone, address: profile.address })
    navigate(`/buyurtmalar/${order.id}`, { replace: true, state: { placed: true } })
  }

  if (step === 'review') {
    const rows: [string, string][] = [
      ['Ism', data.name.trim()],
      ['Telefon', data.phone.trim()],
      ['Olib ketish', `${shop.pickupAddress}`],
      ['Sana va vaqt', `${formatDate(data.date)}, ${slotLabel}`],
      ...(data.comment.trim() ? ([['Izoh', data.comment.trim()]] as [string, string][]) : []),
    ]
    return (
      <div className="shell max-w-3xl!">
        <h1 className="mb-2 text-4xl text-berry-900 sm:text-6xl">Buyurtmani tekshiring</h1>
        <p className="mb-6 text-muted">Maʼlumotlar toʻgʻri boʻlsa, tasdiqlang. Oʻzgartirish uchun “Tahrirlash” tugmasini bosing.</p>
        <ul className="card divide-y divide-berry-100 px-4" aria-label="Tanlangan mahsulotlar">
          {orderable.map((i) => (
            <li key={i.key} className="flex items-center gap-3 py-3">
              <Photo src={i.product.images[0] ?? ''} alt="" sizes="64px" className="size-16 shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{i.product.name}</p>
                <p className="text-sm text-muted">{i.optionsLabel && `${i.optionsLabel}, `}{i.quantity} × {formatPrice(i.unitPrice)}</p>
              </div>
              <span className="shrink-0 font-bold tabular-nums">{formatPrice(i.total)}</span>
            </li>
          ))}
        </ul>
        <dl className="card mt-4 space-y-3 p-5 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-5">
              <dt className="shrink-0 text-muted">{label}</dt>
              <dd className="min-w-0 text-right font-medium wrap-break-word">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="glass mt-4 rounded-[2rem] p-5">
          <Summary totals={totals} method="pickup" />
        </div>
        <p className="mt-4 rounded-2xl bg-berry-50 p-4 text-sm">Demo rejim: onlayn toʻlov va yetkazib berish yoʻq. Buyurtma shu brauzerda saqlanadi, toʻlov doʻkonda amalga oshiriladi deb faraz qilinadi.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={confirm}>Buyurtmani tasdiqlash</button>
          <button type="button" className="btn" onClick={() => setStep('form')}>Tahrirlash</button>
        </div>
      </div>
    )
  }

  return (
    <div className="shell">
      <h1 className="text-4xl text-berry-900 sm:text-6xl">Tezkor buyurtma</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Savatchasiz, bir sahifada: mahsulotlarni tanlang, vaqtni belgilang — doʻkondan olib ketasiz. Yetkazib berish kerak boʻlsa, mahsulotni savatchaga qoʻshib, “Savatcha” orqali buyurtma bering.
      </p>

      <form ref={formRef} onSubmit={review} noValidate className="mt-6 grid items-start gap-5 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-4">
          <section className="card space-y-4 p-5 sm:p-7" aria-labelledby="qo-products">
            <h2 id="qo-products" className="text-2xl">1. Mahsulotlar</h2>
            <div className="glass flex items-center gap-2 rounded-full p-2 pl-5">
              <Search size={19} aria-hidden className="shrink-0 text-berry-600" />
              <input type="text" inputMode="search" aria-label="Mahsulot nomi boʻyicha qidirish" placeholder="Mahsulot nomini yozing" value={search} onChange={(e) => setSearch(e.target.value)} className="min-w-0 flex-1 bg-transparent py-1.5 outline-none placeholder:text-muted/70" />
              {search && (
                <button type="button" className="icon-btn hover:bg-white" aria-label="Qidiruvni tozalash" onClick={() => setSearch('')}>
                  <X size={18} aria-hidden />
                </button>
              )}
            </div>
            {errors.items && (
              <p role="alert" data-invalid="true" tabIndex={-1} className="flex items-center gap-2 text-sm font-medium text-berry-600">
                <CircleAlert size={16} aria-hidden /> {errors.items}
              </p>
            )}
            {shown.length === 0 ? (
              <p className="py-6 text-center text-muted" role="status">“{search.trim()}” nomli mahsulot topilmadi.</p>
            ) : (
              <ul className="divide-y divide-berry-100" aria-label="Mahsulotlar roʻyxati">
                {shown.map((product) => {
                  const line = lineOf(product)
                  const item = line ? items.find((i) => i.product.id === product.id) : undefined
                  const ok = isAvailable(product)
                  return (
                    <li key={product.id} className="flex gap-3 py-3">
                      <Photo src={product.images[0] ?? ''} alt="" sizes="64px" className="size-16 shrink-0 rounded-2xl" />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{product.name}</p>
                        <p className="text-sm text-muted">{formatPrice(item?.unitPrice ?? product.price)} / {product.unit}</p>
                        {line && product.options.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {product.options.map((option) => (
                              <label key={option.id} className="flex items-center gap-1.5 text-sm">
                                <span className="text-muted">{option.name}:</span>
                                <select className="field min-h-9! w-auto! px-3! py-1! text-sm" aria-label={`${product.name}: ${option.name}`} value={line.selection[option.id] ?? option.choices[0]?.id} onChange={(e) => choose(line, { ...line.selection, [option.id]: e.target.value })}>
                                  {option.choices.map((c) => <option key={c.id} value={c.id}>{c.label}{c.priceDelta ? ` (+${formatPrice(c.priceDelta)})` : ''}</option>)}
                                </select>
                              </label>
                            ))}
                          </div>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          {!ok ? (
                            <span className="text-sm font-medium text-berry-600">Hozircha mavjud emas</span>
                          ) : line ? (
                            <>
                              <QuantityStepper label={`${product.name} soni`} min={0} value={line.quantity} max={Math.max(line.quantity, roomFor(product, lines, lineKey(line.productId, line.selection)))} onChange={(q) => change(product, line, q)} />
                              {line.quantity >= maxQuantityFor(product) && product.stock !== undefined && <span className="text-xs text-muted">Omborda koʻpi bilan {product.stock} {product.unit} bor.</span>}
                            </>
                          ) : (
                            <button type="button" className="btn btn-primary min-h-10! px-4! text-sm" onClick={() => pick(product)} aria-label={`${product.name}ni tanlash`}>Tanlash</button>
                          )}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className="card space-y-4 p-5 sm:p-7" aria-labelledby="qo-contact">
            <h2 id="qo-contact" className="text-2xl">2. Aloqa va vaqt</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ism" name="name" autoComplete="name" maxLength={60} value={form.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
              <Field label="Telefon" name="phone" type="tel" autoComplete="tel" placeholder="+998 90 123 45 67" maxLength={22} value={form.phone} error={errors.phone} onChange={(e) => set('phone', e.target.value)} />
            </div>
            <p className="flex items-start gap-2 rounded-2xl bg-berry-50 p-4 text-sm"><Store size={18} aria-hidden className="mt-0.5 shrink-0 text-berry-600" /><span>Olib ketish: {shop.pickupAddress}. {shop.workingHours}.</span></p>
            <div className="sm:max-w-xs">
              <Field label="Sana" name="date" type="date" min={range.min} max={range.max} value={date} error={errors.date} onChange={(e) => set('date', e.target.value)} />
            </div>
            {slots.length > 0 ? (
              <fieldset aria-describedby={errors.slot ? 'qo-slot-error' : undefined}>
                <legend className="mb-2 text-sm font-semibold">Vaqt</legend>
                <div className="flex flex-wrap gap-2">
                  {slots.map((s) => (
                    <label key={s.id} className={`chip ${slot === s.id ? 'chip-active' : ''}`}>
                      <input type="radio" className="sr-only" name="slot" value={s.id} checked={slot === s.id} onChange={() => set('slot', s.id)} />
                      {s.label}
                    </label>
                  ))}
                </div>
                {errors.slot && <p id="qo-slot-error" className="mt-1.5 text-sm font-medium text-berry-600">{errors.slot}</p>}
              </fieldset>
            ) : (
              <p className="text-sm font-medium text-berry-600">Bu kunga boʻsh vaqt qolmadi. Boshqa sanani tanlang.</p>
            )}
            <Field multiline label="Izoh (ixtiyoriy)" name="comment" placeholder="Masalan, qutiga solib bering" maxLength={300} value={form.comment} onChange={(e) => set('comment', e.target.value)} />
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" className="size-5 shrink-0 accent-berry-600" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Aloqa maʼlumotlarimni profilga saqlash
            </label>
          </section>
        </div>

        <aside aria-label="Tanlanganlar" className="glass space-y-4 rounded-[2rem] p-5 lg:sticky lg:top-24">
          <h2 className="flex items-center gap-2 text-2xl"><Zap size={22} aria-hidden className="text-berry-600" /> Tanlanganlar</h2>
          {orderable.length === 0 ? (
            <p className="text-sm text-muted">Hali mahsulot tanlanmadi.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {orderable.map((i) => (
                <li key={i.key} className="flex justify-between gap-3">
                  <span className="min-w-0">{i.product.name}{i.optionsLabel && ` (${i.optionsLabel})`} × {i.quantity}</span>
                  <span className="shrink-0 font-semibold tabular-nums">{formatPrice(i.total)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-berry-200 pt-4">
            <Summary totals={totals} method="pickup" />
          </div>
          <button type="submit" className="btn btn-primary w-full">Tekshirish va davom etish</button>
          <p className="text-xs text-muted">Demo rejim: toʻlov olinmaydi, buyurtma faqat shu brauzerda saqlanadi.</p>
        </aside>
      </form>
    </div>
  )
}
