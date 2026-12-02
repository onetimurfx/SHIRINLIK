import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useSite } from '../../store/SiteProvider'
import { Footer } from './Footer'
import { Header } from './Header'
import { TabBar } from './TabBar'

export function Layout() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const cart = useSite().site.features.cart

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <div className="backdrop" aria-hidden />
      {/* HashRouter bilan #main havolasi ishlamaydi, shuning uchun tugma. */}
      <button type="button" className="btn btn-primary sr-only focus:not-sr-only focus:fixed! focus:top-3 focus:left-3 focus:z-50" onClick={() => main.current?.focus()}>
        Asosiy qismga oʻtish
      </button>
      <Header />
      <main ref={main} tabIndex={-1} key={pathname} className="page-enter pt-6 outline-none sm:pt-8">
        <Outlet />
      </main>
      {/* Pastki panel kontentni yopib qoʻymasligi uchun joy */}
      <div className={`min-[900px]:pb-4 ${cart && pathname.startsWith('/mahsulot/') ? 'pb-48' : 'pb-24'}`}>
        <Footer />
      </div>
      <TabBar />
    </>
  )
}
