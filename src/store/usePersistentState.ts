import { useCallback, useEffect, useRef, useState } from 'react'
import { storage, type Guard } from '../services/storage'

/** localStorage bilan sinxron holat; boshqa varaqdagi oʻzgarishlarni ham oladi. */
export function usePersistentState<T>(name: string, guard: Guard<T>, initial: T) {
  const [value, setValue] = useState<T>(() => storage.read(name, guard, initial))
  const ref = useRef(value)
  const options = useRef({ guard, initial })

  const update = useCallback(
    (next: T | ((current: T) => T)) => {
      const resolved = typeof next === 'function' ? (next as (current: T) => T)(ref.current) : next
      ref.current = resolved
      storage.write(name, resolved)
      setValue(resolved)
    },
    [name],
  )

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== null && event.key !== storage.key(name)) return
      ref.current = storage.read(name, options.current.guard, options.current.initial)
      setValue(ref.current)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [name])

  return [value, update] as const
}
