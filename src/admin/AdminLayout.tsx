import { ExternalLink, LogOut } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { adminSession } from '../services/adminSession'
import { STORAGE_ERROR_EVENT } from '../services/storage'
import { Notice } from './components/ui'
import { useSite } from '../store/SiteProvider'
import { adminModules } from './modules'

const groups: { id: 'main' | 'store' | 'system'; label: string }[] = [
  { id: 'main', label: 'Katalog' },
  { id: 'store', label: 'Doʻkon koʻrinishi' },
  { id: 'system', label: 'Tizim' },
]

export function AdminLayout() {
  const { brand } = useSite().site
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const main = useRef<HTMLElement>(null)
  const [full, setFull] = useState(false)

  useEffect(() => {
    const on = () => setFull(true)
    window.addEventListener(STORAGE_ERROR_EVENT, on)
    return () => window.removeEventListener(STORAGE_ERROR_EVENT, on)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const logout = () => {
    adminSession.logout()
    navigate('/admin/kirish', { replace: true })
  }
  const link = ({ isActive }: { isActive: boolean }) =>
    `flex shrink-0 items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-[0.95rem] font-semibold whitespace-nowrap transition-colors ${isActive ? 'bg-white text-berry-700 shadow-md shadow-berry-200/60' : 'text-ink/80 hover:bg-white/60'}`

  return (
    <div className="min-[960px]:grid min-[960px]:grid-cols-[17rem_1fr]">
      <div className="backdrop" aria-hidden />
      <aside className="glass sticky top-0 z-30 border-b border-white/60 min-[960px]:h-dvh min-[960px]:border-r min-[960px]:border-b-0" aria-label="Admin menyusi">
        <div className="flex items-center justify-between gap-3 px-4 pt-3 min-[960px]:flex-col min-[960px]:items-stretch min-[960px]:gap-1 min-[960px]:px-5 min-[960px]:pt-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <img src={brand.logo || './favicon.svg'} alt="" className="size-8 shrink-0 rounded-lg object-contain" />
            <div className="min-w-0">
              <p className="truncate font-display text-lg leading-tight font-bold text-berry-700">{brand.name}</p>
              <p className="text-xs text-muted">Admin panel (demo)</p>
            </div>
          </div>
          <div className="flex gap-1.5 min-[960px]:hidden">
            <NavLink to="/" className="icon-btn" aria-label="Doʻkonni ochish"><ExternalLink size={18} aria-hidden /></NavLink>
            <button type="button" className="icon-btn" aria-label="Chiqish" onClick={logout}><LogOut size={18} aria-hidden /></button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 py-2.5 min-[960px]:block min-[960px]:overflow-visible min-[960px]:px-3 min-[960px]:py-4" aria-label="Admin boʻlimlari">
          {groups.map((g) => (
            <div key={g.id} className="flex gap-1 min-[960px]:mb-4 min-[960px]:block min-[960px]:space-y-0.5">
              <p className="hidden px-3.5 pb-1 text-xs font-semibold text-muted min-[960px]:block">{g.label}</p>
              {adminModules.filter((m) => m.group === g.id).map((m) => (
                <NavLink key={m.id} to={m.path ? `/admin/${m.path}` : '/admin'} end={m.path === ''} className={link}>
                  <m.icon size={19} aria-hidden />
                  {m.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="hidden space-y-1 px-3 pb-5 min-[960px]:absolute min-[960px]:inset-x-0 min-[960px]:bottom-0 min-[960px]:block">
          <NavLink to="/" className={link}><ExternalLink size={19} aria-hidden />Doʻkonni koʻrish</NavLink>
          <button type="button" className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-[0.95rem] font-semibold text-ink/80 hover:bg-white/60" onClick={logout}><LogOut size={19} aria-hidden />Chiqish</button>
        </div>
      </aside>
      <main ref={main} tabIndex={-1} className="min-w-0 px-4 py-6 outline-none sm:px-8 sm:py-8 min-[960px]:px-10">
        <div className="mx-auto max-w-5xl">
          {full && <div className="mb-4"><Notice tone="danger" role="alert">Oxirgi oʻzgarish brauzer xotirasiga saqlanmadi (joy yetmayapti). Katta rasmlarni olib tashlang yoki “Tizim” boʻlimida zaxira nusxa oling.</Notice></div>}
          <Outlet />
        </div>
      </main>
    </div>
  )
}
