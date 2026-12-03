import { lowStock } from '../../domain/catalog'
import type { Product } from '../../domain/types'

export function availabilityText(product: Product): string {
  if (product.availability === 'out_of_stock') return 'Hozircha mavjud emas'
  if (product.availability === 'preorder') return `Oldindan tayyorlanadi, ${Math.max(product.leadDays, 1)} kun`
  const low = lowStock(product)
  if (low !== null) return `Omborda faqat ${low} ${product.unit} qoldi`
  return product.leadDays > 0 ? `Mavjud, ${product.leadDays} kunda tayyor` : 'Mavjud'
}

const dot = { in_stock: 'bg-emerald-500', preorder: 'bg-amber-500', out_of_stock: 'bg-stone-400' }

export function AvailabilityBadge({ product, className = '' }: { product: Product; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium text-muted ${className}`}>
      <span className={`size-2 shrink-0 rounded-full ${dot[product.availability]}`} aria-hidden />
      {availabilityText(product)}
    </span>
  )
}
