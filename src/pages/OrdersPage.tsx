import { ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/ui/EmptyState'
import { Photo } from '../components/ui/Photo'
import { StatusPill } from '../components/ui/StatusPill'
import { useTitle } from '../hooks/useTitle'
import { formatDate, formatPrice } from '../lib/format'
import { useUser } from '../store/UserProvider'

export function OrdersPage() {
  const { orders } = useUser()
  useTitle('Buyurtmalar tarixi')
  return (
    <div className="shell max-w-3xl!">
      <h1 className="mb-6 text-4xl text-berry-900 sm:text-6xl">Buyurtmalar tarixi</h1>
      {orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Hali buyurtma yoʻq" text="Birinchi buyurtmangizdan keyin u shu yerda saqlanadi.">
          <Link to="/katalog" className="btn btn-primary">Shirinlik tanlash</Link>
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={`/buyurtmalar/${order.id}`} className="card block p-5 hover:bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg">Buyurtma {order.id}</h2>
                  <StatusPill status={order.status} />
                </div>
                <p className="mt-1 text-sm text-muted">{formatDate(order.createdAt)}, {order.items.reduce((n, i) => n + i.quantity, 0)} ta mahsulot</p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex -space-x-3">
                    {order.items.slice(0, 4).map((i, index) => (
                      <Photo key={index} src={i.image} alt="" sizes="48px" className="size-12 rounded-full border-2 border-white" />
                    ))}
                  </div>
                  <span className="font-bold tabular-nums">{formatPrice(order.totals.total)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
