import { createContext, useContext } from 'react'

export function createStrictContext<T>(name: string) {
  const Context = createContext<T | null>(null)
  function useStrict(): T {
    const value = useContext(Context)
    if (value === null) throw new Error(`${name} provider topilmadi`)
    return value
  }
  return [Context.Provider, useStrict] as const
}
