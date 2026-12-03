import { House, ShoppingBag, Store, UserRound, Zap, type LucideIcon } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../../store/CartProvider'
import { useSite } from '../../store/SiteProvider'

interface Tab {
  to: string
  /** Koʻrinadigan qisqa yozuv. */
  label: string
  /** Ekran oʻqish dasturi uchun toʻliq nom. */
  name: string
  icon: LucideIcon
  match: string[]
}

/**
 * Pastki menyu: Bosh sahifa, Katalog, Tezkor buyurtma, Savatcha, Profil.
 * Qidiruv alohida boʻlim emas — u Katalog sahifasining yuqorisida.
 * Savatcha va Tezkor buyurtma modullari adminda oʻchirilsa, ularning tablari ham yoʻqoladi.
 */
export function TabBar() {
  const { pathname } = useLocation()
  const { count } = useCart()
  const { features } = useSite().site
  const tabs: Tab[] = [
    { to: '/', label: 'Bosh', name: 'Bosh sahifa', icon: House, match: ['/'] },
    { to: '/katalog', label: 'Katalog', name: 'Katalog', icon: Store, match: ['/katalog', '/mahsulot'] },
    ...(features.quickOrder ? [{ to: '/tezkor-buyurtma', label: 'Tezkor', name: 'Tezkor buyurtma', icon: Zap, match: ['/tezkor-buyurtma'] }] : []),
    ...(features.cart ? [{ to: '/savatcha', label: 'Savatcha', name: 'Savatcha', icon: ShoppingBag, match: ['/savatcha', '/buyurtma'] }] : []),
    { to: '/profil', label: 'Profil', name: 'Profil', icon: UserRound, match: ['/profil', '/buyurtmalar'] },
  ]
  const section = `/${pathname.split('/')[1] ?? ''}`
  const active = tabs.findIndex((t) => t.match.includes(section))

  return (
    <nav aria-label="Pastki menyu" className="tabbar glass min-[900px]:hidden" style={{ ['--tabs' as string]: tabs.length }}>
      {active >= 0 && <span className="tab-indicator" style={{ transform: `translateX(${active * 100}%)` }} aria-hidden />}
      <ul className="relative grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map(({ to, label, name, icon: Icon }, index) => (
          <li key={to}>
            <Link
              to={to}
              aria-current={index === active ? 'page' : undefined}
              aria-label={to === '/savatcha' && count > 0 ? `${name}, ${count} ta mahsulot` : name}
              className="flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[0.68rem] font-semibold text-ink/65 aria-[current=page]:text-berry-700"
            >
              <span className="relative">
                <Icon size={21} aria-hidden />
                {to === '/savatcha' && count > 0 && (
                  <span key={count} className="bump absolute -top-1.5 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-berry-600 px-1 text-[0.6rem] leading-none font-bold text-white" aria-hidden>
                    {count}
                  </span>
                )}
              </span>
              <span aria-hidden>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
