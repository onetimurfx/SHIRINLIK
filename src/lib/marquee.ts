/** Avtomatik lenta uchun sof yordamchilar (DOMsiz, testlanadi). */

/** Aylanish uchun kerakli nusxalar soni: koʻrinish oynasi + ikki chekka zaxira. */
export function copiesFor(viewport: number, period: number): number {
  if (!(period > 0) || !(viewport > 0)) return 3
  return Math.min(12, Math.ceil(viewport / period) + 2)
}

/** Joyni [period, 2·period) oraligʻiga qaytaradi: lenta sakramasdan aylanadi. */
export function wrapScroll(pos: number, period: number): number {
  if (!(period > 0)) return pos
  return period + (((pos - period) % period) + period) % period
}

/** Chapdan oʻngga harakat: `scrollLeft` kamayadi. */
export function advance(pos: number, seconds: number, speed: number, period: number): number {
  return wrapScroll(pos - speed * seconds, period)
}

/** Bir kadrda sakrab ketmaslik uchun vaqt qadamini cheklaydi. */
export const clampDelta = (seconds: number): number => Math.min(0.05, Math.max(0, seconds))

/** Foydalanuvchi qoʻl bilan surdimi (bizning yozuvimizdan katta farq)? */
export const isUserScroll = (current: number, written: number): boolean => Math.abs(current - written) > 1.5

export const RESUME_AFTER_MS = 2000
