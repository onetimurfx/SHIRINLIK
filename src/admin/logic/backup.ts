import { isRecord, normalizeCatalog, normalizeSite } from '../../domain/normalize'
import type { Analytics } from '../../domain/stats'
import type { Catalog, SiteSettings } from '../../domain/types'

export const BACKUP_VERSION = 1

export interface Backup {
  app: 'shirinlik'
  version: number
  exportedAt: string
  catalog: Catalog
  site: SiteSettings
  analytics: Analytics | null
}

export function createBackup(catalog: Catalog, site: SiteSettings, analytics: Analytics | null, now: Date): Backup {
  return { app: 'shirinlik', version: BACKUP_VERSION, exportedAt: now.toISOString(), catalog, site, analytics }
}

export type ParsedBackup = { ok: true; catalog: Catalog; site: SiteSettings; analytics: Analytics | null } | { ok: false; error: string }

const isCounts = (v: unknown): v is Record<string, number> => isRecord(v) && Object.values(v).every((n) => typeof n === 'number' && Number.isFinite(n))

export function parseBackup(text: string): ParsedBackup {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'Fayl JSON formatida emas.' }
  }
  if (!isRecord(raw) || raw.app !== 'shirinlik') return { ok: false, error: 'Bu SHIRINLIK zaxira nusxasi emas.' }
  if (typeof raw.version !== 'number' || raw.version > BACKUP_VERSION) return { ok: false, error: 'Zaxira nusxa yangiroq versiyada yaratilgan.' }
  const catalog = normalizeCatalog(raw.catalog)
  if (!catalog) return { ok: false, error: 'Zaxira nusxada katalog topilmadi yoki buzilgan.' }
  const a = raw.analytics
  const analytics = isRecord(a) && ['views', 'categories', 'searches', 'daily'].every((k) => isCounts(a[k])) ? ({ views: a.views, categories: a.categories, searches: a.searches, daily: a.daily, sample: a.sample === true } as Analytics) : null
  return { ok: true, catalog, site: normalizeSite(raw.site), analytics }
}
