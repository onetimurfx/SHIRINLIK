import { statusLabels } from '../../config/shop'
import type { OrderStatus } from '../../domain/types'

const styles: Record<OrderStatus, string> = {
  new: 'bg-berry-100 text-berry-700',
  preparing: 'bg-amber-100 text-amber-900',
  delivering: 'bg-sky-100 text-sky-900',
  completed: 'bg-emerald-100 text-emerald-900',
  cancelled: 'bg-stone-200 text-stone-700',
}

export function StatusPill({ status }: { status: OrderStatus }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>{statusLabels[status]}</span>
}
