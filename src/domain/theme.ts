import { DEFAULT_THEME } from '../config/siteDefaults'
import type { Theme } from './types'

export type RGB = [number, number, number]
const WHITE: RGB = [255, 255, 255]
const BLACK: RGB = [0, 0, 0]

export function parseHex(value: string): RGB | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim())
  if (!m?.[1]) return null
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB
}

export const toHex = (c: RGB): string => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')
export const normalizeHex = (value: string, fallback: string): string => { const c = parseHex(value); return c ? toHex(c) : fallback }
/** `t` 0 → a, 1 → b. */
export const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * t) as RGB
const channels = (c: RGB) => `${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])}`

export function luminance(c: RGB): number {
  const [r, g, b] = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 }) as RGB
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: RGB, b: RGB): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** Tugma matni (oq) asosiy rangda oʻqiladimi? */
export const primaryReadable = (hex: string): boolean => { const c = parseHex(hex); return !c || contrast(WHITE, mix(c, BLACK, 0.06)) >= 4.5 }

/** Matn rangi fonda oʻqiladimi? */
export function backgroundReadable(primary: string, background: string): boolean {
  const p = parseHex(primary), b = parseHex(background)
  return !p || !b || contrast(mix(p, BLACK, 0.72), b) >= 4.5
}

export const isDefaultTheme = (t: Theme): boolean => t.primary === DEFAULT_THEME.primary && t.background === DEFAULT_THEME.background && t.glassOpacity === DEFAULT_THEME.glassOpacity && t.glassBlur === DEFAULT_THEME.glassBlur

/**
 * Mavzudan CSS oʻzgaruvchilari. Standart mavzu uchun boʻsh obyekt qaytadi:
 * u holda `index.css` dagi asl qiymatlar ishlaydi va dizayn oʻzgarmaydi.
 */
export function themeVars(theme: Theme): Record<string, string> {
  const vars: Record<string, string> = {}
  const p = parseHex(theme.primary)
  const bg = parseHex(theme.background)
  if (p && theme.primary !== DEFAULT_THEME.primary) {
    const tints: [string, RGB][] = [
      ['50', mix(p, WHITE, 0.94)], ['100', mix(p, WHITE, 0.88)], ['200', mix(p, WHITE, 0.76)], ['300', mix(p, WHITE, 0.56)],
      ['500', mix(p, WHITE, 0.1)], ['600', p], ['700', mix(p, BLACK, 0.18)], ['900', mix(p, BLACK, 0.62)],
    ]
    for (const [k, c] of tints) vars[`--color-berry-${k}`] = toHex(c)
    vars['--btn-top'] = toHex(mix(p, WHITE, 0.14))
    vars['--btn-bottom'] = toHex(mix(p, BLACK, 0.1))
    vars['--accent-rgb'] = channels(p)
    vars['--shadow-rgb'] = channels(mix(p, BLACK, 0.35))
    vars['--color-ink'] = toHex(mix(p, BLACK, 0.72))
    vars['--color-muted'] = toHex(mix(p, [110, 110, 110], 0.65))
  }
  if (bg && (theme.background !== DEFAULT_THEME.background || vars['--btn-top'])) {
    const tint = mix(p ?? bg, WHITE, 0.72)
    vars['--color-cream'] = toHex(bg)
    vars['--bg-top'] = toHex(mix(bg, mix(p ?? bg, WHITE, 0.9), 0.5))
    vars['--bg-bottom'] = toHex(bg)
    vars['--bg-blob-1'] = toHex(tint)
    vars['--bg-blob-2'] = toHex(mix(tint, [255, 214, 180], 0.5))
    vars['--bg-blob-3'] = toHex(mix(p ?? bg, WHITE, 0.65))
    vars['--bg-blob-4'] = toHex(mix(bg, WHITE, 0.5))
  }
  if (theme.glassOpacity !== DEFAULT_THEME.glassOpacity) vars['--glass-k'] = String(+(theme.glassOpacity / DEFAULT_THEME.glassOpacity).toFixed(3))
  if (theme.glassBlur !== DEFAULT_THEME.glassBlur) vars['--glass-blur'] = `${theme.glassBlur}px`
  return vars
}

export const themeVarNames = ['--color-berry-50', '--color-berry-100', '--color-berry-200', '--color-berry-300', '--color-berry-500', '--color-berry-600', '--color-berry-700', '--color-berry-900', '--btn-top', '--btn-bottom', '--accent-rgb', '--shadow-rgb', '--color-ink', '--color-muted', '--color-cream', '--bg-top', '--bg-bottom', '--bg-blob-1', '--bg-blob-2', '--bg-blob-3', '--bg-blob-4', '--glass-k', '--glass-blur']
