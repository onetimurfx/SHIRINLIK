import { Eye, FolderTree, Package, Percent, PlusCircle, Palette } from 'lucide-react'
import { Link } from 'react-router-dom'
import { catalogStats, totalViews } from '../../domain/stats'
import { formatPrice } from '../../lib/format'
import { analytics } from '../../services/analytics'
import { useCatalog } from '../../store/CatalogProvider'
import { useSite } from '../../store/SiteProvider'
import { AdminPage, Panel, StatCard } from '../components/ui'

export function DashboardPage() {
  const { rawCatalog } = useCatalog()
  const { site } = useSite()
  const s = catalogStats(rawCatalog, site.discounts, new Date())
  const views = totalViews(analytics.load())
  const hidden = rawCatalog.products.length - s.inStock - s.preorder - s.outOfStock
  return (
    <AdminPage title="Boshqaruv paneli" intro={`${site.brand.name} doʻkoni holati: katalog, chegirmalar va koʻrinish bir joyda.`} actions={<Link to="/admin/mahsulotlar/yangi" className="btn btn-primary"><PlusCircle size={18} aria-hidden />Mahsulot qoʻshish</Link>}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Package} label="Mahsulotlar" value={s.products} hint={`${s.inStock} ta mavjud`} to="/admin/mahsulotlar" />
        <StatCard icon={FolderTree} label="Kategoriyalar" value={s.categories} to="/admin/kategoriyalar" />
        <StatCard icon={Percent} label="Amaldagi chegirmalar" value={s.liveDiscounts} hint={`${s.withDiscount} ta mahsulotda eski narx`} to="/admin/chegirmalar" />
        <StatCard icon={Eye} label="Mahsulot koʻrishlar" value={views} hint="shu brauzerda" to="/admin/statistika" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Narxlar" description="Katalogdagi narxlar boʻyicha qisqacha maʼlumot.">
          <dl className="grid gap-3 text-center min-[560px]:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {[['Eng arzon', s.min], ['Oʻrtacha', s.average], ['Eng qimmat', s.max]].map(([k, v]) => (
              <div key={k as string} className="min-w-0 rounded-2xl bg-white/70 p-3"><dt className="text-sm text-muted">{k}</dt><dd className="mt-1 font-semibold tabular-nums">{formatPrice(v as number)}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted">Mavjud: {s.inStock} · Buyurtma bilan: {s.preorder} · Tugagan: {s.outOfStock}{hidden > 0 ? ` · Boshqa: ${hidden}` : ''}</p>
        </Panel>
        <Panel title="Tez havolalar">
          <ul className="grid gap-2 sm:grid-cols-2">
            {[['/admin/dizayn', 'Rang va shaffoflikni oʻzgartirish', Palette], ['/admin/bannerlar', 'Bosh sahifa bannerlari', Percent], ['/admin/kategoriyalar', 'Yangi kategoriya yaratish', FolderTree], ['/admin/brend', 'Nom va logotip', Package]].map(([to, label, Icon]) => {
              const I = Icon as typeof Palette
              return <li key={to as string}><Link to={to as string} className="flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3 font-medium hover:bg-white"><I size={18} className="text-berry-600" aria-hidden />{label as string}</Link></li>
            })}
          </ul>
        </Panel>
        <Panel title="Kategoriyalar boʻyicha" className="lg:col-span-2">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {s.perCategory.map((c) => <li key={c.id} className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-2.5"><span className="truncate">{c.name}</span><span className="ml-2 font-semibold tabular-nums">{c.count}</span></li>)}
          </ul>
        </Panel>
      </div>
    </AdminPage>
  )
}
