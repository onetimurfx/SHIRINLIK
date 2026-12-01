import { Minus, Plus } from 'lucide-react'
import { shop } from '../../config/shop'

interface Props {
  value: number
  onChange: (value: number) => void
  label: string
}

export function QuantityStepper({ value, onChange, label }: Props) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full border border-white bg-white/75 p-0.5">
      <button type="button" className="icon-btn size-10! hover:bg-berry-50" aria-label="Kamaytirish" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus size={17} aria-hidden className={value <= 1 ? 'opacity-35' : ''} />
      </button>
      <output className="w-8 text-center font-semibold tabular-nums">{value}</output>
      <button type="button" className="icon-btn size-10! hover:bg-berry-50" aria-label="Koʻpaytirish" disabled={value >= shop.maxQuantity} onClick={() => onChange(value + 1)}>
        <Plus size={17} aria-hidden className={value >= shop.maxQuantity ? 'opacity-35' : ''} />
      </button>
    </div>
  )
}
