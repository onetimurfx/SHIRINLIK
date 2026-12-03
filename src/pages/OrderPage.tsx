import { CheckCircle2 } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ConfirmButton } from '../components/ui/ConfirmButton'
import { Photo } from '../components/ui/Photo'
import { StatusPill } from '../components/ui/StatusPill'
import { Summary } from '../components/ui/Summary'
import { deliveryLabels, paymentLabels, shop } from '../config/shop'
import { canCancel } from '../domain/orders'
import type { Order } from '../domain/types'
import { useTitle } from '../hooks/useTitle'
import { formatDate, formatPrice } from '../lib/format'
import { useFeature } from '../store/SiteProvider'
import { useCart } from '../store/CartProvider'
import { useCatalog } from '../store/CatalogProvider'
import { useToast } from '../store/ToastProvider'
import { useUser } from '../store/UserProvider'
import { NotFoundPage } from './NotFoundPage'

export function OrderPage() {
  const { orderId } = useParams()
  const { orders, cancelOrder } = useUser()
  const { products } = useCatalog()
  const { add } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const cartOn = useFeature('cart')
  const placed = Boolean((useLocation().state as { placed?: boolean } | null)?.placed)
  const order = orders.find((o) => o.id === orderId)
  useTitle(order ? `Buyurtma ${order.id}` : undefined)

  if (!order) return <NotFoundPage />

  const reorder = (source: Order) => {
    let added = 0
    for (const item of source.items) {
      const product = products.find((p) => p.id === item.productId)
      if (product && add(product, item.quantity, item.selection)) added += 1
    }
    if (added === 0) return toast('Bu mahsulotlar hozircha mavjud emas')
    toast(added < source.items.length ? 'Mavjud mahsulotlar savatchaga qoʻshildi' : 'Mahsulotlar savatchaga qoʻshildi')
    navigate('/savatcha')
  }

  const slot = shop.timeSlots.find((s) => s.id === order.form.slot)?.label ?? order.form.slot
  const details = [
    ['Qabul qiluvchi', order.form.name],
    ['Telefon', order.form.phone],
    ['Usul', deliveryLabels[order.form.method]],
    ['Manzil', order.form.method === 'delivery' ? order.form.address : shop.pickupAddress],
    ['Vaqt', `${formatDate(order.form.date)}, ${slot}`],
    ...(order.source === 'quick' ? [] : [['Toʻlov', paymentLabels[order.form.payment]]]),
    ...(order.form.comment ? [['Izoh', order.form.comment]] : []),
  ] as const

  return (
    <div className="shell max-w-3xl!">
      {placed && order.status === 'new' && (
        <div role="status" className="glass mb-6 flex items-start gap-4 rounded-[2rem] p-5">
          <CheckCircle2 size={36} aria-hidden className="shrink-0 text-emerald-600" />
          <div>
            <h2 className="text-2xl">{order.source === 'quick' ? 'Tezkor buyurtmangiz qabul qilindi' : 'Buyurtmangiz qabul qilindi'}</h2>
            <p className="mt-1 text-sm text-muted">
              {order.source === 'quick'
                ? `Buyurtma raqami: ${order.id}. Olib ketish: ${formatDate(order.form.date)}, ${shop.timeSlots.find((s) => s.id === order.form.slot)?.label ?? order.form.slot}. Bu demo buyurtma: u shu brauzerda saqlandi, doʻkonga yuborilmaydi.`
                : 'Bu demo buyurtma: u shu brauzerda saqlandi, haqiqiy yetkazib berish amalga oshirilmaydi.'}
            </p>
          </div>
        </div>
      )}
      <Link to="/buyurtmalar" className="text-sm font-semibold text-berry-600">Barcha buyurtmalar</Link>
      <div className="mt-2 mb-5 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl break-all text-berry-900 sm:text-5xl">Buyurtma {order.id}</h1>
        <StatusPill status={order.status} />
      </div>

      <ul className="card divide-y divide-berry-100 px-4">
        {order.items.map((item, index) => (
          <li key={index} className="flex items-center gap-3 py-3">
            <Photo src={item.image} alt="" sizes="64px" className="size-16 shrink-0 rounded-2xl" />
            <div className="min-w-0 flex-1">
              {products.some((p) => p.slug === item.slug) ? (
                <Link to={`/mahsulot/${item.slug}`} className="font-semibold hover:text-berry-600">{item.name}</Link>
              ) : (
                <span className="font-semibold">{item.name}</span>
              )}
              <p className="text-sm text-muted">{item.optionsLabel && `${item.optionsLabel}, `}{item.quantity} × {formatPrice(item.unitPrice)}</p>
            </div>
          </li>
        ))}
      </ul>

      <dl className="card mt-4 space-y-3 p-5 text-sm">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-5">
            <dt className="shrink-0 text-muted">{label}</dt>
            <dd className="min-w-0 text-right font-medium wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="glass mt-4 rounded-[2rem] p-5">
        <Summary totals={order.totals} method={order.form.method} />
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        {cartOn && <button type="button" className="btn btn-primary" onClick={() => reorder(order)}>Qayta buyurtma berish</button>}
        <Link to="/katalog" className="btn">Katalogga qaytish</Link>
        {canCancel(order) && (
          <ConfirmButton label="Buyurtmani bekor qilish" question="Buyurtma bekor qilinsinmi?" confirmLabel="Ha, bekor qilish" onConfirm={() => { cancelOrder(order.id); toast('Buyurtma bekor qilindi') }} />
        )}
      </div>
    </div>
  )
}
