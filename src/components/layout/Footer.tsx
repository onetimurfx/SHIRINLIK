import { Link } from 'react-router-dom'
import { useCatalog } from '../../store/CatalogProvider'
import { useSite } from '../../store/SiteProvider'
import { Logo } from './Logo'
import { navLinks } from './nav'

const handle = (v: string) => v.trim().replace(/^@/, '')

export function Footer() {
  const { categories } = useCatalog()
  const { brand, features } = useSite().site
  const links = [...navLinks(features), ...(features.cart ? [{ to: '/savatcha', label: 'Savatcha' }] : []), { to: '/profil', label: 'Profil' }]
  return (
    <footer className="shell mt-20 pb-6">
      <div className="glass grid gap-8 rounded-[2.25rem] p-7 sm:grid-cols-2 sm:p-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          {brand.tagline && <p className="mt-3 max-w-xs text-sm text-muted">{brand.tagline}</p>}
        </div>
        <nav aria-label="Sahifalar">
          <h2 className="mb-3 text-lg">Sahifalar</h2>
          <ul className="space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-berry-600">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Kategoriyalar roʻyxati">
          <h2 className="mb-3 text-lg">Kategoriyalar</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm lg:grid-cols-1">
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={`/katalog/${c.slug}`} className="hover:text-berry-600">{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="text-sm">
          <h2 className="mb-3 text-lg">Aloqa</h2>
          {brand.workingHours && <p>{brand.workingHours}</p>}
          {brand.address && <p className="mt-1">{brand.address}</p>}
          {brand.phone && <p className="mt-1"><a className="hover:text-berry-600" href={`tel:${brand.phone.replace(/[^\d+]/g, '')}`}>{brand.phone}</a></p>}
          {(brand.telegram || brand.instagram) && (
            <p className="mt-1 flex flex-wrap gap-x-4">
              {brand.telegram && <a className="hover:text-berry-600" href={`https://t.me/${handle(brand.telegram)}`} target="_blank" rel="noreferrer">Telegram</a>}
              {brand.instagram && <a className="hover:text-berry-600" href={`https://instagram.com/${handle(brand.instagram)}`} target="_blank" rel="noreferrer">Instagram</a>}
            </p>
          )}
          <p className="mt-4 text-muted">Demo katalog: narxlar va tavsiflar namunaviy. Suratlar: Unsplash.</p>
        </div>
      </div>
    </footer>
  )
}
