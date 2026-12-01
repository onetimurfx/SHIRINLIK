import type { DeliveryMethod, Totals } from '../../domain/types'
import { formatPrice } from '../../lib/format'

export function Summary({ totals, method = 'delivery' }: { totals: Totals; method?: DeliveryMethod }) {
  return (
    <dl className="space-y-2.5 text-sm">
      <Row label="Mahsulotlar" value={formatPrice(totals.subtotal)} />
      {totals.discount > 0 && <Row label="Promokod chegirmasi" value={`−${formatPrice(totals.discount)}`} accent />}
      <Row
        label={method === 'pickup' ? 'Olib ketish' : 'Yetkazib berish'}
        value={totals.delivery === 0 ? 'Bepul' : formatPrice(totals.delivery)}
      />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-berry-200 pt-3">
        <dt className="text-base font-semibold">Jami</dt>
        <dd className="text-2xl font-bold tabular-nums">{formatPrice(totals.total)}</dd>
      </div>
    </dl>
  )
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${accent ? 'text-berry-600' : ''}`}>
      <dt className={accent ? '' : 'text-muted'}>{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  )
}
