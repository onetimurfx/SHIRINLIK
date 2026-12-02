import { toDateKey } from '../lib/format'
import { emptyAnalytics, recordSearch, recordView, type Analytics } from '../domain/stats'
import { storage } from './storage'

const isNumberRecord = (v: unknown): v is Record<string, number> => typeof v === 'object' && v !== null && Object.values(v).every((n) => typeof n === 'number')
const isAnalytics = (v: unknown): v is Analytics => typeof v === 'object' && v !== null && ['views', 'categories', 'searches', 'daily'].every((k) => isNumberRecord((v as Record<string, unknown>)[k]))

export const analytics = {
  load: (): Analytics => storage.read('analytics', isAnalytics, emptyAnalytics()),
  save: (a: Analytics) => storage.write('analytics', a),
  clear: () => storage.remove('analytics'),
  view(productId: string, categoryId: string, now = new Date()) {
    this.save(recordView(this.load(), productId, categoryId, toDateKey(now)))
  },
  search(query: string) {
    this.save(recordSearch(this.load(), query))
  },
}
