import { Minus, Plus } from 'lucide-react'
import { shop } from '../../config/shop'

interface Props {
  value: number
  onChange: (value: number) => void
  label: string
  /** Eng koʻp miqdor (ombor chegarasi); berilmasa umumiy chegara. */
  max?: number
  /** 0 dan boshlash mumkinmi (tezkor buyurtma ustunida). */
  min?: number
}

export function QuantityStepper({ value, onChange, label, max = shop.maxQuantity, min = 1 }: Props) {
  const top = Math.min(max, shop.maxQuantity)
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-full border border-white bg-white/75 p-0.5">
      <button type="button" className="icon-btn size-10! hover:bg-berry-50" aria-label="Kamaytirish" disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Minus size={17} aria-hidden className={value <= min ? 'opacity-35' : ''} />
      </button>
      <output className="w-8 text-center font-semibold tabular-nums">{value}</output>
      <button type="button" className="icon-btn size-10! hover:bg-berry-50" aria-label="Koʻpaytirish" disabled={value >= top} onClick={() => onChange(value + 1)}>
        <Plus size={17} aria-hidden className={value >= top ? 'opacity-35' : ''} />
      </button>
    </div>
  )
}
