export const MAX_IMAGE_CHARS = 450_000

export class ImageError extends Error {}

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new ImageError('Faylni oʻqib boʻlmadi.'))
    reader.readAsDataURL(file)
  })
}

export interface ImageOptions {
  /** Eng uzun tomon, px. */
  maxSide: number
  /** Shaffoflikni saqlash kerakmi (logo). */
  transparent?: boolean
}

/**
 * Yuklangan rasmni kichraytirib data URL qiladi, shunda LocalStorage (≈5 MB) tez toʻlib qolmaydi.
 * SVG kichik boʻlsa oʻzgartirilmaydi.
 */
export async function fileToDataUrl(file: File, { maxSide, transparent = false }: ImageOptions): Promise<string> {
  if (!file.type.startsWith('image/')) throw new ImageError('Faqat rasm faylini tanlang (JPG, PNG, WebP).')
  if (file.type === 'image/svg+xml') {
    if (file.size > 150_000) throw new ImageError('SVG fayl 150 KB dan oshmasligi kerak.')
    return readAsDataUrl(file)
  }
  if (file.size > 15_000_000) throw new ImageError('Rasm 15 MB dan kichik boʻlishi kerak.')
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new ImageError('Bu rasmni ochib boʻlmadi. Boshqa fayl tanlang.')
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new ImageError('Brauzer rasmni qayta ishlay olmadi.')
  if (!transparent) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height) }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const type = transparent ? 'image/png' : 'image/jpeg'
  for (const quality of [0.85, 0.72, 0.6, 0.45]) {
    const url = canvas.toDataURL(type, quality)
    if (url.length <= MAX_IMAGE_CHARS) return url
  }
  throw new ImageError('Rasm juda katta. Kichikroq rasm tanlang.')
}

export const isDataUrl = (v: string): boolean => v.startsWith('data:')

/** Qoʻlda kiritilgan manzil: https:// yoki data:image/ yoki sayt ichidagi yoʻl. */
export const isImageSource = (v: string): boolean => v === '' || /^https?:\/\//i.test(v) || /^data:image\//i.test(v) || v.startsWith('./')
