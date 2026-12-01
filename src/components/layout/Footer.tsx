import { Link } from 'react-router-dom'
import { shop } from '../../config/shop'
import { useCatalog } from '../../store/CatalogProvider'
import { Logo } from './Logo'
import { navLinks } from './nav'

export function Footer() {
  const { categories } = useCatalog()
  return (
    <footer className="shell mt-20 pb-6">
      <div className="glass grid gap-8 rounded-[2.25rem] p-7 sm:grid-cols-2 sm:p-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">Tortlar, pishiriqlar va qoʻlda tayyorlangan shirinliklar bir joyda.</p>
        </div>
        <nav aria-label="Sahifalar">
          <h2 className="mb-3 text-lg">Sahifalar</h2>
          <ul className="space-y-2 text-sm">
            {[...navLinks, { to: '/profil', label: 'Profil' }].map((l) => (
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
          <h2 className="mb-3 text-lg">Doʻkon</h2>
          <p>{shop.workingHours}</p>
          <p className="mt-1">{shop.pickupAddress}</p>
          <p className="mt-4 text-muted">
            Bu namoyish uchun demo sayt: toʻlov olinmaydi va buyurtma yetkazilmaydi. Suratlar: Unsplash.
          </p>
        </div>
      </div>
    </footer>
  )
}
