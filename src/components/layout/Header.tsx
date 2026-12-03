import { ClipboardList, Search, ShoppingBag, UserRound } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../../store/CartProvider'
import { useSite } from '../../store/SiteProvider'
import { Logo } from './Logo'
import { navLinks } from './nav'

function DesktopNav() {
  const { pathname } = useLocation()
  const links = navLinks(useSite().site.features)
  const ref = useRef<HTMLElement>(null)
  const [pill, setPill] = useState<{ x: number; width: number } | null>(null)

  useLayoutEffect(() => {
    const nav = ref.current
    if (!nav) return
    const measure = () => {
      const active = nav.querySelector<HTMLElement>('[aria-current="page"]')
      setPill(active ? { x: active.offsetLeft, width: active.offsetWidth } : null)
    }
    measure()
    // Shrift yuklanganda yoki oyna oʻlchami oʻzgarganda qayta oʻlchaydi.
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    nav.querySelectorAll('a').forEach((a) => observer.observe(a))
    observer.observe(nav)
    return () => observer.disconnect()
  }, [pathname])

  return (
    <nav ref={ref} aria-label="Asosiy menyu" className="relative hidden rounded-full bg-berry-100/55 min-[900px]:flex">
      {pill && <span className="nav-indicator" style={{ width: pill.width, transform: `translateX(${pill.x}px)` }} aria-hidden />}
      {links.map((link) => (
        <NavLink key={link.to} to={link.to} end={link.to === '/'} className="relative rounded-full px-4 py-2.5 text-sm font-semibold text-ink/75 hover:text-berry-700 aria-[current=page]:text-berry-700">
          {link.label}
        </NavLink>
      ))}
    </nav>
  )
}

export function Header() {
  const { count } = useCart()
  const { features } = useSite().site
  return (
    <header className="sticky top-0 z-40 pt-[max(0.6rem,env(safe-area-inset-top))]">
      <div className="shell">
        <div className="glass flex items-center justify-center gap-2 rounded-full py-1.5 pr-1.5 pl-4 min-[900px]:justify-between">
          <Logo />
          <DesktopNav />
          <div className="flex items-center">
            {features.cart && (
              <Link to="/savatcha" className="icon-btn relative hover:bg-white/80 min-[900px]:hidden!" aria-label={count > 0 ? `Savatcha, ${count} ta mahsulot` : 'Savatcha'}>
                <ShoppingBag size={20} aria-hidden />
                {count > 0 && (
                  <span key={count} className="bump absolute top-0.5 right-0.5 grid h-[1.05rem] min-w-[1.05rem] place-items-center rounded-full bg-berry-600 px-1 text-[0.62rem] leading-none font-bold text-white" aria-hidden>
                    {count}
                  </span>
                )}
              </Link>
            )}
            {features.orders && (
              <Link to="/buyurtmalar" className="icon-btn hover:bg-white/80 min-[900px]:hidden!" aria-label="Buyurtmalar tarixi">
                <ClipboardList size={20} aria-hidden />
              </Link>
            )}
            <Link to="/qidiruv" className="icon-btn hidden! hover:bg-white/80 min-[900px]:inline-grid!" aria-label="Qidiruv">
              <Search size={20} aria-hidden />
            </Link>
            <Link to="/profil" className="icon-btn hidden! hover:bg-white/80 min-[900px]:inline-grid!" aria-label="Profil">
              <UserRound size={20} aria-hidden />
            </Link>
            {features.cart && (
              <Link to="/savatcha" className="btn btn-primary ml-1 hidden! min-h-11! px-5! min-[900px]:inline-flex!">
                <ShoppingBag size={18} aria-hidden />
                Savatcha
                {count > 0 && (
                  <span key={count} className="bump grid h-6 min-w-6 place-items-center rounded-full bg-white px-1.5 text-xs font-bold text-berry-700">
                    {count}
                  </span>
                )}
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
