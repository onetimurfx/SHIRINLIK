import { useMemo, type ReactNode } from 'react'
import type { Order, OrderStatus, Profile } from '../domain/types'
import { canCancel } from '../domain/orders'
import { isOrderList, isProfile, isStringList } from '../services/guards'
import { createStrictContext } from './createContext'
import { usePersistentState } from './usePersistentState'

interface UserValue {
  profile: Profile
  saveProfile: (profile: Profile) => void
  favorites: string[]
  toggleFavorite: (productId: string) => void
  orders: Order[]
  addOrder: (order: Order) => void
  cancelOrder: (id: string) => void
  /** Admin panel: buyurtma holatini oʻzgartiradi. */
  setOrderStatus: (id: string, status: OrderStatus) => void
  recentSearches: string[]
  rememberSearch: (query: string) => void
  clearSearches: () => void
  clearAll: () => void
}

const emptyProfile: Profile = { name: '', phone: '', address: '' }

const [Provider, useUser] = createStrictContext<UserValue>('User')
export { useUser }

export function UserProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = usePersistentState<Profile>('profile', isProfile, emptyProfile)
  const [favorites, setFavorites] = usePersistentState<string[]>('favorites', isStringList, [])
  const [orders, setOrders] = usePersistentState<Order[]>('orders', isOrderList, [])
  const [recentSearches, setSearches] = usePersistentState<string[]>('searches', isStringList, [])

  const value = useMemo<UserValue>(
    () => ({
      profile,
      saveProfile: setProfile,
      favorites,
      toggleFavorite: (id) =>
        setFavorites((list) => (list.includes(id) ? list.filter((x) => x !== id) : [id, ...list])),
      orders,
      addOrder: (order) => setOrders((list) => [order, ...list]),
      cancelOrder: (id) =>
        setOrders((list) => list.map((o) => (o.id === id && canCancel(o) ? { ...o, status: 'cancelled' } : o))),
      setOrderStatus: (id, status) => setOrders((list) => list.map((o) => (o.id === id ? { ...o, status } : o))),
      recentSearches,
      rememberSearch: (query) => {
        const q = query.trim()
        if (q.length < 2) return
        setSearches((list) => [q, ...list.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6))
      },
      clearSearches: () => setSearches([]),
      clearAll: () => {
        setProfile(emptyProfile)
        setFavorites([])
        setOrders([])
        setSearches([])
      },
    }),
    [profile, favorites, orders, recentSearches, setProfile, setFavorites, setOrders, setSearches],
  )

  return <Provider value={value}>{children}</Provider>
}
