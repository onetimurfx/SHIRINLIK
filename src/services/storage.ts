const PREFIX = 'shirinlik:v1:'

export type Guard<T> = (value: unknown) => value is T

/** Yozish muvaffaqiyatsiz boʻlsa (xotira toʻla yoki bloklangan), admin panel ogohlantirish koʻrsatishi uchun. */
export const STORAGE_ERROR_EVENT = 'shirinlik:storage-error'

/** localStorage xavfsiz oʻrami: maxfiy rejim, toʻla xotira yoki buzilgan JSON saytni toʻxtatmaydi. */
export const storage = {
  key: (name: string) => PREFIX + name,
  prefix: PREFIX,
  read<T>(name: string, guard: Guard<T>, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(PREFIX + name)
      if (raw === null) return fallback
      const value: unknown = JSON.parse(raw)
      return guard(value) ? value : fallback
    } catch {
      return fallback
    }
  },
  write(name: string, value: unknown): boolean {
    try {
      window.localStorage.setItem(PREFIX + name, JSON.stringify(value))
      return true
    } catch {
      window.dispatchEvent(new Event(STORAGE_ERROR_EVENT))
      return false
    }
  },
  remove(name: string): void {
    try {
      window.localStorage.removeItem(PREFIX + name)
    } catch {
      // eʼtibor berilmaydi
    }
  },
  /** Doʻkon maʼlumotlari band qilgan xotira (belgilarda). */
  usedChars(): number {
    try {
      let total = 0
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i)
        if (key?.startsWith(PREFIX)) total += key.length + (window.localStorage.getItem(key)?.length ?? 0)
      }
      return total
    } catch {
      return 0
    }
  },
}
