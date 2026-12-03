import { ShoppingBag, Trash2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/ui/EmptyState'
import { Photo } from '../components/ui/Photo'
import { QuantityStepper } from '../components/ui/QuantityStepper'
import { Summary } from '../components/ui/Summary'
import { shop } from '../config/shop'
import { calculateTotals, findPromo } from '../domain/cart'
import { useTitle } from '../hooks/useTitle'
import { formatPrice } from '../lib/format'
import { useCart } from '../store/CartProvider'

function PromoForm() {
  const { promoCode, setPromoCode } = useCart()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const promo = findPromo(promoCode)

  if (promo)
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-berry-50 p-2 pl-4 text-sm">
        <p className="flex-1"><strong>{promo.code}</strong> qoʻllandi: {promo.percent}% chegirma</p>
        <button type="button" className="icon-btn hover:bg-white" aria-label="Promokodni olib tashlash" onClick={() => setPromoCode(null)}>
          <X size={17} aria-hidden />
        </button>
      </div>
    )

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found = findPromo(code)
    if (!found) return setError('Bunday promokod yoʻq. Yozilishini tekshiring.')
    setPromoCode(found.code)
    setCode('')
    setError('')
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex gap-2">
        <input className="field flex-1 uppercase placeholder:normal-case" aria-label="Promokod" placeholder="Promokod" aria-invalid={error ? true : undefined} aria-describedby={error ? 'promo-error' : undefined} value={code} onChange={(e) => { setCode(e.target.value); setError('') }} />
        <button type="submit" className="btn btn-glass" disabled={!code.trim()}>Qoʻllash</button>
      </div>
      {error && <p id="promo-error" role="alert" className="mt-1.5 text-sm font-medium text-berry-600">{error}</p>}
    </form>
  )
}

export function CartPage() {
  const { items, promoCode, setQuantity, setSelection, remove } = useCart()
  useTitle('Savatcha')
  const totals = calculateTotals(items, promoCode, 'delivery')
  const canCheckout = items.some((i) => i.available)
  const toFree = shop.freeDeliveryFrom - (totals.subtotal - totals.discount)

  return (
    <div className="shell">
      <h1 className="mb-6 text-4xl text-berry-900 sm:text-6xl">Savatcha</h1>
      {items.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Savatchangiz boʻsh" text="Yoqqan shirinligingizni qoʻshing, u shu yerda koʻrinadi.">
          <Link to="/katalog" className="btn btn-primary">Katalogni ochish</Link>
        </EmptyState>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_24rem]">
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.key} className="card flex gap-3 p-2.5 sm:gap-5 sm:p-3">
                <Link to={`/mahsulot/${item.product.slug}`} className="shrink-0 self-start" tabIndex={-1} aria-hidden>
                  <Photo src={item.product.images[0] ?? ''} alt="" sizes="128px" className="size-22 rounded-[1.35rem] sm:size-32" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col py-0.5">
                  <div className="flex items-start gap-1">
                    <div className="min-w-0 flex-1">
                      <h2 className="text-base sm:text-xl">
                        <Link to={`/mahsulot/${item.product.slug}`} className="hover:text-berry-600">{item.product.name}</Link>
                      </h2>
                      <p className="mt-0.5 text-sm text-muted">
                        {[item.optionsLabel, `${formatPrice(item.unitPrice)} / ${item.product.unit}`].filter(Boolean).join(', ')}
                      </p>
                    </div>
                    <button type="button" className="icon-btn -mt-1.5 size-10! text-muted hover:bg-berry-50 hover:text-berry-600" aria-label={`${item.product.name}ni olib tashlash`} onClick={() => remove(item.key)}>
                      <Trash2 size={18} aria-hidden />
                    </button>
                  </div>
                  {item.available && item.product.options.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {item.product.options.map((option) => (
                        <label key={option.id} className="flex items-center gap-1.5 text-sm">
                          <span className="text-muted">{option.name}:</span>
                          <select className="field min-h-9! w-auto! px-3! py-1! text-sm" aria-label={`${item.product.name}: ${option.name}`} value={item.selection[option.id] ?? option.choices[0]?.id} onChange={(e) => setSelection(item.key, { ...item.selection, [option.id]: e.target.value })}>
                            {option.choices.map((c) => <option key={c.id} value={c.id}>{c.label}{c.priceDelta ? ` (+${formatPrice(c.priceDelta)})` : ''}</option>)}
                          </select>
                        </label>
                      ))}
                    </div>
                  )}
                  {item.available ? (
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                      <QuantityStepper label={`${item.product.name} soni`} value={item.quantity} max={item.maxQuantity} onChange={(q) => setQuantity(item.key, q)} />
                      <span className="font-bold tabular-nums">{formatPrice(item.total)}</span>
                      {item.quantity >= item.maxQuantity && item.product.stock !== undefined && <p className="w-full text-xs text-muted">Omborda koʻpi bilan {item.product.stock} {item.product.unit} bor.</p>}
                    </div>
                  ) : (
                    <p className="mt-auto pt-2 text-sm font-medium text-berry-600">Hozircha mavjud emas, jami summaga qoʻshilmadi.</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <aside aria-label="Buyurtma summasi" className="glass space-y-5 rounded-[2rem] p-5 lg:sticky lg:top-24">
            {totals.subtotal > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium">
                  {toFree > 0 ? `Bepul yetkazishgacha yana ${formatPrice(toFree)}` : 'Yetkazib berish bepul'}
                </p>
                <div className="h-2 overflow-hidden rounded-full bg-berry-100" aria-hidden>
                  <div className="h-full rounded-full bg-linear-to-r from-berry-300 to-berry-600 transition-[width] duration-500" style={{ width: `${Math.min(100, ((totals.subtotal - totals.discount) / shop.freeDeliveryFrom) * 100)}%` }} />
                </div>
              </div>
            )}
            <PromoForm />
            <Summary totals={totals} />
            {canCheckout ? (
              <Link to="/buyurtma" className="btn btn-primary w-full">Buyurtma berish</Link>
            ) : (
              <button type="button" className="btn btn-primary w-full" disabled>Buyurtma berish</button>
            )}
            <p className="text-xs text-muted">Demo rejim: toʻlov olinmaydi, kuryer yoʻq — buyurtma faqat shu brauzerda saqlanadi.</p>
          </aside>
        </div>
      )}
    </div>
  )
}
