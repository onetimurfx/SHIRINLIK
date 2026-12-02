import { useEffect, useMemo, type ReactNode } from 'react'
import { normalizeSite } from '../domain/normalize'
import { themeVarNames, themeVars } from '../domain/theme'
import type { FeatureId, SiteSettings } from '../domain/types'
import { createStrictContext } from './createContext'
import { usePersistentState } from './usePersistentState'

interface SiteValue {
  site: SiteSettings
  /** Sozlamalarni yangilaydi: darhol doʻkonda koʻrinadi va LocalStorage’ga yoziladi. */
  update: (change: (current: SiteSettings) => SiteSettings) => void
  replace: (next: SiteSettings) => void
  reset: () => void
  isCustomized: boolean
}

const [Provider, useSite] = createStrictContext<SiteValue>('Site')
export { useSite }

export const useFeature = (id: FeatureId): boolean => useSite().site.features[id]

const isAny = (v: unknown): v is unknown => v !== undefined

function setFavicon(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.append(link)
  }
  link.removeAttribute('type')
  link.href = href
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = usePersistentState<unknown>('site', isAny, null)
  const site = useMemo(() => normalizeSite(raw), [raw])

  const value = useMemo<SiteValue>(
    () => ({
      site,
      update: (change) => setRaw((current: unknown) => change(normalizeSite(current))),
      replace: (next) => setRaw(normalizeSite(next)),
      reset: () => setRaw(null),
      isCustomized: raw !== null,
    }),
    [site, raw, setRaw],
  )

  // Mavzu: faqat oʻzgartirilgan qiymatlar CSS oʻzgaruvchisiga yoziladi, standart holatda asl dizayn.
  const { theme, brand } = site
  useEffect(() => {
    const root = document.documentElement
    for (const name of themeVarNames) root.style.removeProperty(name)
    for (const [name, v] of Object.entries(themeVars(theme))) root.style.setProperty(name, v)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.background)
  }, [theme])

  useEffect(() => setFavicon(brand.logo || './favicon.svg'), [brand.logo])

  return <Provider value={value}>{children}</Provider>
}
