import { formatPrice } from '../../lib/format'

export function Price({ value, old, className = '' }: { value: number; old?: number; className?: string }) {
  return (
    <span className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className="font-bold whitespace-nowrap tabular-nums">{formatPrice(value)}</span>
      {old !== undefined && old > value && (
        <s className="text-[0.75em] whitespace-nowrap text-muted tabular-nums">
          <span className="sr-only">Eski narx: </span>
          {formatPrice(old)}
        </s>
      )}
    </span>
  )
}
