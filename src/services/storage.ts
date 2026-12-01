const PREFIX = 'shirinlik:v1:'

export type Guard<T> = (value: unknown) => value is T

/** localStorage xavfsiz oʻrami: maxfiy rejim, toʻla xotira yoki buzilgan JSON saytni toʻxtatmaydi. */
export const storage = {
  key: (name: string) => PREFIX + name,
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
  write(name: string, value: unknown): void {
    try {
      window.localStorage.setItem(PREFIX + name, JSON.stringify(value))
    } catch {
      // Saqlab boʻlmasa, maʼlumot sahifa yopilguncha xotirada qoladi.
    }
  },
}
