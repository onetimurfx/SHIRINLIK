import { House, Search, Store, UserRound, type LucideIcon } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

interface Tab {
  to: string
  label: string
  icon: LucideIcon
  match: string[]
}

export function TabBar() {
  const { pathname } = useLocation()
  // Pastki menyu doim 4 ta boʻlim: savatcha va buyurtmalarga sarlavhadagi tugma orqali kiriladi.
  const tabs: Tab[] = [
    { to: '/', label: 'Bosh', icon: House, match: ['/'] },
    { to: '/katalog', label: 'Katalog', icon: Store, match: ['/katalog', '/mahsulot'] },
    { to: '/qidiruv', label: 'Qidiruv', icon: Search, match: ['/qidiruv'] },
    { to: '/profil', label: 'Profil', icon: UserRound, match: ['/profil', '/buyurtmalar'] },
  ]
  const section = `/${pathname.split('/')[1] ?? ''}`
  const active = tabs.findIndex((t) => t.match.includes(section))

  return (
    <nav aria-label="Pastki menyu" className="tabbar glass min-[900px]:hidden" style={{ ['--tabs' as string]: tabs.length }}>
      {active >= 0 && <span className="tab-indicator" style={{ transform: `translateX(${active * 100}%)` }} aria-hidden />}
      <ul className="relative grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map(({ to, label, icon: Icon }, index) => (
          <li key={to}>
            <Link
              to={to}
              aria-current={index === active ? 'page' : undefined}
              className="flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[0.68rem] font-semibold text-ink/65 aria-[current=page]:text-berry-700"
            >
              <span className="relative">
                <Icon size={21} aria-hidden />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
