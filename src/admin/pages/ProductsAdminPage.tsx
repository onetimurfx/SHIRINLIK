import { Copy, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import { formatPrice } from '../../lib/format'
import { useCatalog } from '../../store/CatalogProvider'
import { useToast } from '../../store/ToastProvider'
import { AdminPage, Empty, SelectField } from '../components/ui'
import { deleteProduct, upsertProduct } from '../logic/ops'
import { duplicateProduct } from '../logic/productForm'
import { ProductForm } from './ProductForm'

const availLabel = { in_stock: 'Mavjud', preorder: 'Buyurtma bilan', out_of_stock: 'Tugagan' } as const

function ProductList() {
  const { rawCatalog, products: shown, setCatalog } = useCatalog()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [removing, setRemoving] = useState<string | null>(null)
  const catName = (id: string) => rawCatalog.categories.find((c) => c.id === id)?.name ?? 'Kategoriyasiz'
  const priced = useMemo(() => new Map(shown.map((p) => [p.id, p.price])), [shown])
  const list = rawCatalog.products.filter((p) => (!cat || p.categoryId === cat) && (!q.trim() || p.name.toLowerCase().includes(q.trim().toLowerCase())))

  return (
    <AdminPage title="Mahsulotlar" intro={`Katalogda ${rawCatalog.products.length} ta mahsulot. Qoʻshing, tahrirlang yoki oʻchiring.`} actions={<Link to="/admin/mahsulotlar/yangi" className="btn btn-primary"><Plus size={18} aria-hidden />Mahsulot qoʻshish</Link>}>
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_16rem]">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden />
          <input className="field pl-11!" type="search" aria-label="Mahsulot qidirish" placeholder="Nomi boʻyicha qidirish" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <SelectField label="Kategoriya" value={cat} onChange={setCat} options={[{ value: '', label: 'Hammasi' }, ...rawCatalog.categories.map((c) => ({ value: c.id, label: c.name }))]} />
      </div>
      {list.length === 0 ? <Empty>{rawCatalog.products.length === 0 ? 'Katalog boʻsh. Birinchi mahsulotni qoʻshing.' : 'Hech narsa topilmadi.'}</Empty> : (
        <ul className="space-y-2">
          {list.map((p) => {
            const live = priced.get(p.id) ?? p.price
            return (
              <li key={p.id} className="card flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-berry-50">{p.images[0] && <img src={p.images[0].startsWith('http') ? `${p.images[0]}?auto=format&fit=crop&w=160&q=70` : p.images[0]} alt="" loading="lazy" className="size-full object-cover" />}</div>
                <div className="min-w-0 flex-1 basis-44">
                  <p className="truncate font-semibold">{p.name}</p>
                  <p className="text-sm text-muted">{catName(p.categoryId)} · {availLabel[p.availability]}</p>
                  <p className="text-sm font-medium tabular-nums">{formatPrice(p.price)}{live < p.price && <span className="ml-2 text-berry-700">chegirma bilan: {formatPrice(live)}</span>}</p>
                </div>
                {removing === p.id ? (
                  <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`${p.name} oʻchirilsinmi?`}>
                    <span className="text-sm font-medium">Oʻchirilsinmi?</span>
                    <button type="button" className="btn btn-primary min-h-10! px-4!" autoFocus onClick={() => { setCatalog((c) => deleteProduct(c, p.id)); setRemoving(null); toast('Mahsulot oʻchirildi') }}>Ha, oʻchirish</button>
                    <button type="button" className="btn btn-glass min-h-10! px-4!" onClick={() => setRemoving(null)}>Yoʻq</button>
                  </div>
                ) : (
                  <div className="flex gap-1">
                    <Link to={`/admin/mahsulotlar/${p.id}`} className="icon-btn" aria-label={`${p.name}: tahrirlash`}><Pencil size={17} aria-hidden /></Link>
                    <button type="button" className="icon-btn" aria-label={`${p.name}: nusxa olish`} onClick={() => { setCatalog((c) => upsertProduct(c, duplicateProduct(p, c.products, new Date()))); toast('Nusxa yaratildi') }}><Copy size={17} aria-hidden /></button>
                    <button type="button" className="icon-btn" aria-label={`${p.name}: oʻchirish`} onClick={() => setRemoving(p.id)}><Trash2 size={17} aria-hidden /></button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </AdminPage>
  )
}

export function ProductsAdminPage() {
  return (
    <Routes>
      <Route index element={<ProductList />} />
      <Route path="yangi" element={<ProductForm />} />
      <Route path=":id" element={<ProductForm />} />
    </Routes>
  )
}
