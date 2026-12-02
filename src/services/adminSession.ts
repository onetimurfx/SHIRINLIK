import { ADMIN_SESSION_HOURS, adminDemo } from '../config/admin'
import { storage } from './storage'

const isSession = (v: unknown): v is { at: number } => typeof v === 'object' && v !== null && typeof (v as { at?: unknown }).at === 'number'

export const adminSession = {
  login(username: string, password: string, now = Date.now()): boolean {
    if (username.trim() !== adminDemo.username || password !== adminDemo.password) return false
    storage.write('admin-session', { at: now })
    return true
  },
  isActive(now = Date.now()): boolean {
    const s = storage.read<{ at: number } | null>('admin-session', (v): v is { at: number } | null => v === null || isSession(v), null)
    return s !== null && now - s.at < ADMIN_SESSION_HOURS * 3_600_000 && now >= s.at
  },
  logout: () => storage.remove('admin-session'),
}
