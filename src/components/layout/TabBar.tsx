import { House, Search, ShoppingBag, Store, UserRound } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../../store/CartProvider'

const tabs = [
  { to: '/', label: 'Bosh', icon: House, match: ['/'] },
  { to: '/katalog', label: 'Katalog', icon: Store, match: ['/katalog', '/kategoriyalar', '/mahsulot'] },
  { to: '/qidiruv', label: 'Qidiruv', icon: Search, match: ['/qidiruv'] },
  { to: '/savatcha', label: 'Savatcha', icon: ShoppingBag, match: ['/savatcha', '/buyurtma'] },
  { to: '/profil', label: 'Profil', icon: UserRound, match: ['/profil', '/buyurtmalar'] },
]

export function TabBar() {
  const { pathname } = useLocation()
  const { count } = useCart()
  const section = `/${pathname.split('/')[1] ?? ''}`
  const active = tabs.findIndex((t) => t.match.includes(section))

  return (
    <nav aria-label="Pastki menyu" className="tabbar glass min-[900px]:hidden">
      {active >= 0 && <span className="tab-indicator" style={{ transform: `translateX(${active * 100}%)` }} aria-hidden />}
      <ul className="relative grid grid-cols-5">
        {tabs.map(({ to, label, icon: Icon }, index) => (
          <li key={to}>
            <Link
              to={to}
              aria-current={index === active ? 'page' : undefined}
              className="flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[0.68rem] font-semibold text-ink/65 aria-[current=page]:text-berry-700"
            >
              <span className="relative">
                <Icon size={21} aria-hidden />
                {to === '/savatcha' && count > 0 && (
                  <span key={count} className="bump absolute -top-2 -right-3 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-berry-600 px-1 text-[0.65rem] text-white">
                    <span className="sr-only">Savatchada </span>
                    {count}
                  </span>
                )}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
