const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']

export function formatPrice(value: number): string {
  const digits = Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `${digits} soʻm`
}

/** Mahalliy vaqt boʻyicha YYYY-MM-DD (UTC emas). */
export function toDateKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

export function formatDate(value: string): string {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  if (Number.isNaN(date.getTime())) return value
  return `${date.getDate()}-${months[date.getMonth()]}, ${date.getFullYear()}`
}

const UNSPLASH = 'https://images.unsplash.com/'

/** Unsplash rasmlariga oʻlcham qoʻshadi; boshqa manzillar (masalan, public/ ichidagi fayllar) oʻzgarmaydi. */
export function imageUrl(src: string, width: number): string {
  if (!src.startsWith(UNSPLASH)) return src
  return `${src}?auto=format&fit=crop&w=${width}&q=75`
}

export function imageSrcSet(src: string, widths: number[]): string | undefined {
  if (!src.startsWith(UNSPLASH)) return undefined
  return widths.map((w) => `${imageUrl(src, w)} ${w}w`).join(', ')
}
