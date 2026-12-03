import { useState } from 'react'
import { StatusPill } from '../../components/ui/StatusPill'
import { deliveryLabels, paymentLabels, shop, statusLabels } from '../../config/shop'
import type { Order, OrderStatus } from '../../domain/types'
import { formatDate, formatPrice } from '../../lib/format'
import { useToast } from '../../store/ToastProvider'
import { useUser } from '../../store/UserProvider'
import { AdminPage, Empty, Notice, Panel } from '../components/ui'

const allStatuses = Object.keys(statusLabels) as OrderStatus[]
/** Tezkor buyurtma va olib ketish uchun “Yoʻlda” holati yoʻq: kuryer ishlamaydi. */
const statusesFor = (order: Order) => allStatuses.filter((s) => s !== 'delivering' || (order.source !== 'quick' && order.form.method === 'delivery') || order.status === 'delivering')

function OrderCard({ order }: { order: Order }) {
  const { setOrderStatus } = useUser()
  const toast = useToast()
  const slot = shop.timeSlots.find((s) => s.id === order.form.slot)?.label ?? order.form.slot
  const quick = order.source === 'quick'
  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl break-all">{order.id}</h2>
          <p className="text-sm text-muted">{new Date(order.createdAt).toLocaleString('uz-UZ')} · {quick ? 'Tezkor buyurtma' : 'Savatcha orqali'}</p>
        </div>
        <StatusPill status={order.status} />
      </div>
      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <div><dt className="text-muted">Mijoz</dt><dd className="font-medium">{order.form.name}, {order.form.phone}</dd></div>
        <div><dt className="text-muted">Usul</dt><dd className="font-medium">{deliveryLabels[order.form.method]}{order.form.method === 'delivery' && order.form.address ? `: ${order.form.address}` : ''}</dd></div>
        <div><dt className="text-muted">Sana va vaqt</dt><dd className="font-medium">{formatDate(order.form.date)}, {slot}</dd></div>
        {!quick && <div><dt className="text-muted">Toʻlov</dt><dd className="font-medium">{paymentLabels[order.form.payment]}</dd></div>}
        {order.form.comment && <div className="sm:col-span-2"><dt className="text-muted">Izoh</dt><dd className="font-medium wrap-break-word">{order.form.comment}</dd></div>}
      </dl>
      <ul className="mt-4 divide-y divide-berry-100 text-sm">
        {order.items.map((i, index) => (
          <li key={index} className="flex justify-between gap-3 py-2">
            <span className="min-w-0">{i.name}{i.optionsLabel && ` (${i.optionsLabel})`} × {i.quantity}</span>
            <span className="shrink-0 font-semibold tabular-nums">{formatPrice(i.unitPrice * i.quantity)}</span>
          </li>
        ))}
        <li className="flex justify-between gap-3 py-2 text-base font-bold"><span>Jami</span><span className="tabular-nums">{formatPrice(order.totals.total)}</span></li>
      </ul>
      <label className="mt-4 flex flex-wrap items-center gap-3 text-sm font-semibold">
        Holati
        <select
          className="field min-h-10! w-auto!"
          value={order.status}
          aria-label={`${order.id}: holati`}
          onChange={(e) => { setOrderStatus(order.id, e.target.value as OrderStatus); toast(`${order.id}: ${statusLabels[e.target.value as OrderStatus]}`) }}
        >
          {statusesFor(order).map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
        </select>
      </label>
    </Panel>
  )
}

export function OrdersAdminPage() {
  const { orders } = useUser()
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all')
  const shown = filter === 'all' ? orders : orders.filter((o) => o.status === filter)
  const count = (s: OrderStatus) => orders.filter((o) => o.status === s).length

  return (
    <AdminPage title="Buyurtmalar" intro="Mijozlar shu brauzerda bergan buyurtmalar. Holatni oʻzgartirsangiz, mijozning buyurtma sahifasida ham yangilanadi.">
      <div className="mb-4"><Notice>Demo: buyurtmalar server yoki SMS orqali kelmaydi — LocalStorage’da, faqat shu brauzerda saqlanadi. Toʻlov va yetkazib berish integratsiyasi yoʻq.</Notice></div>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Holat boʻyicha filtr">
        <button type="button" className={`chip ${filter === 'all' ? 'chip-active' : ''}`} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>Hammasi ({orders.length})</button>
        {allStatuses.map((s) => (
          <button key={s} type="button" className={`chip ${filter === s ? 'chip-active' : ''}`} aria-pressed={filter === s} onClick={() => setFilter(s)}>{statusLabels[s]} ({count(s)})</button>
        ))}
      </div>
      {orders.length === 0 ? <Empty>Hali buyurtma yoʻq. Doʻkonda savatcha yoki “Tezkor buyurtma” orqali buyurtma bering — shu yerda koʻrinadi.</Empty>
        : shown.length === 0 ? <Empty>Bu holatda buyurtma yoʻq.</Empty>
        : <div className="space-y-4">{shown.map((o) => <OrderCard key={o.id} order={o} />)}</div>}
    </AdminPage>
  )
}
