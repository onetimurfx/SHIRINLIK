import { ArrowLeft, Plus, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Field } from '../../components/ui/Field'
import { useCatalog } from '../../store/CatalogProvider'
import { useSite } from '../../store/SiteProvider'
import { useToast } from '../../store/ToastProvider'
import { AdminPage, ImageInput, Notice, Panel, SelectField } from '../components/ui'
import { OptionsEditor } from '../components/OptionsEditor'
import { sortedByOrder, upsertProduct } from '../logic/ops'
import { applyType, autoSlug, draftFromProduct, draftToProduct, emptyDraft, MAX_PRODUCT_IMAGES, validateDraft, type DraftErrors, type ProductDraft } from '../logic/productForm'

export function ProductForm() {
  const { id } = useParams()
  const { rawCatalog } = useCatalog()
  const existing = id ? rawCatalog.products.find((p) => p.id === id) : undefined
  if (id && !existing) {
    return (
      <AdminPage title="Mahsulot topilmadi">
        <Notice tone="warn">Bunday mahsulot yoʻq yoki oʻchirilgan.</Notice>
        <p className="mt-4"><Link to="/admin/mahsulotlar" className="btn btn-glass">Roʻyxatga qaytish</Link></p>
      </AdminPage>
    )
  }
  return <Editor key={existing?.id ?? 'new'} productId={existing?.id} />
}

function Editor({ productId }: { productId?: string }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { rawCatalog, setCatalog } = useCatalog()
  const { site } = useSite()
  const cats = sortedByOrder(rawCatalog.categories)
  const existing = productId ? rawCatalog.products.find((p) => p.id === productId) : undefined
  const [draft, setDraft] = useState<ProductDraft>(() => (existing ? draftFromProduct(existing) : emptyDraft(cats[0]?.id ?? '')))
  const [slugTouched, setSlugTouched] = useState(!!existing)
  const [errors, setErrors] = useState<DraftErrors>({})
  const set = (patch: Partial<ProductDraft>) => setDraft((d) => ({ ...d, ...patch }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const err = validateDraft(draft, rawCatalog.categories, rawCatalog.products)
    setErrors(err)
    if (Object.keys(err).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    const product = draftToProduct(draft, existing, rawCatalog.products, new Date())
    setCatalog((c) => upsertProduct(c, product))
    toast(existing ? 'Mahsulot saqlandi' : 'Mahsulot qoʻshildi')
    navigate('/admin/mahsulotlar')
  }
  const pickType = (typeId: string) => {
    const t = site.productTypes.find((x) => x.id === typeId)
    setDraft((d) => (t ? applyType(d, t) : { ...d, typeId: '' }))
  }
  const setImage = (i: number, v: string) => set({ images: draft.images.map((x, j) => (j === i ? v : x)) })

  return (
    <AdminPage title={existing ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'} actions={<Link to="/admin/mahsulotlar" className="btn btn-glass"><ArrowLeft size={17} aria-hidden />Roʻyxat</Link>}>
      {cats.length === 0 && <div className="mb-4"><Notice tone="warn">Avval kamida bitta kategoriya yarating.</Notice></div>}
      <form onSubmit={submit} noValidate className="space-y-6">
        <Panel title="Asosiy maʼlumot">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nomi" value={draft.name} error={errors.name} onChange={(e) => set({ name: e.target.value, slug: slugTouched ? draft.slug : autoSlug(e.target.value) })} />
            <Field label="Havola (slug)" value={draft.slug} error={errors.slug} hint="Manzilda koʻrinadi: /mahsulot/havola" onChange={(e) => { setSlugTouched(true); set({ slug: e.target.value.toLowerCase() }) }} />
            <SelectField label="Kategoriya" value={draft.categoryId} error={errors.categoryId} onChange={(categoryId) => set({ categoryId })} options={cats.map((c) => ({ value: c.id, label: c.name }))} />
            <SelectField label="Mahsulot turi" value={draft.typeId} onChange={pickType} hint="Turni tanlasangiz, birlik va parametrlar shablondan toʻldiriladi." options={[{ value: '', label: 'Turisiz' }, ...site.productTypes.map((t) => ({ value: t.id, label: t.name }))]} />
          </div>
          <div className="mt-4 grid gap-4">
            <Field label="Qisqa tavsif" value={draft.shortDescription} maxLength={140} onChange={(e) => set({ shortDescription: e.target.value })} />
            <Field label="Batafsil tavsif" multiline rows={4} value={draft.description} onChange={(e) => set({ description: e.target.value })} />
          </div>
        </Panel>
        <Panel title="Narx va mavjudlik">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Narx (soʻm)" inputMode="numeric" value={draft.price} error={errors.price} onChange={(e) => set({ price: e.target.value })} />
            <Field label="Eski narx (ixtiyoriy)" inputMode="numeric" value={draft.oldPrice} error={errors.oldPrice} hint="Chegirmani koʻrsatish uchun." onChange={(e) => set({ oldPrice: e.target.value })} />
            <Field label="Oʻlchov birligi" value={draft.unit} onChange={(e) => set({ unit: e.target.value })} />
            <SelectField label="Mavjudlik" value={draft.availability} onChange={(v) => set({ availability: v as ProductDraft['availability'] })} options={[{ value: 'in_stock', label: 'Mavjud' }, { value: 'preorder', label: 'Buyurtma bilan' }, { value: 'out_of_stock', label: 'Tugagan' }]} />
            <Field label="Tayyorlash (kun)" inputMode="numeric" value={draft.leadDays} error={errors.leadDays} onChange={(e) => set({ leadDays: e.target.value })} />
            <Field label="Omborda (dona)" inputMode="numeric" value={draft.stock} error={errors.stock} hint="Boʻsh qoldirsangiz, cheklanmaydi. Savatchada shu sondan oshmaydi." onChange={(e) => set({ stock: e.target.value })} />
            <Field label="Sotilgan soni" inputMode="numeric" value={draft.sold} error={errors.sold} hint="“Eng koʻp sotilganlar” uchun. Boʻsh boʻlsa, hisobga olinmaydi." onChange={(e) => set({ sold: e.target.value })} />
            <Field label="Mashhurlik (0–100)" inputMode="numeric" value={draft.popularity} error={errors.popularity} onChange={(e) => set({ popularity: e.target.value })} />
          </div>
          <label className="mt-4 flex items-center gap-3 font-medium"><input type="checkbox" className="size-5 accent-berry-600" checked={draft.isNew} onChange={(e) => set({ isNew: e.target.checked })} />“Yangi” belgisi</label>
        </Panel>
        <Panel title="Rasmlar" description={`Eng koʻpi bilan ${MAX_PRODUCT_IMAGES} ta. Birinchi rasm asosiy.`}>
          <div className="space-y-4">
            {draft.images.map((src, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="min-w-0 flex-1"><ImageInput label={`Rasm ${i + 1}`} value={src} onChange={(v) => setImage(i, v)} maxSide={1200} /></div>
                <button type="button" className="icon-btn mt-6" aria-label={`Rasm ${i + 1}ni olib tashlash`} onClick={() => set({ images: draft.images.filter((_, j) => j !== i) })}><X size={17} aria-hidden /></button>
              </div>
            ))}
            {draft.images.length < MAX_PRODUCT_IMAGES && <button type="button" className="btn btn-glass" onClick={() => set({ images: [...draft.images, ''] })}><Plus size={16} aria-hidden />Rasm qoʻshish</button>}
            {errors.images && <p role="alert" className="text-sm font-medium text-berry-600">{errors.images}</p>}
          </div>
        </Panel>
        <Panel title="Parametrlar va xususiyatlar">
          <div className="space-y-6">
            <OptionsEditor value={draft.options} onChange={(options) => set({ options })} />
            {errors.options && <p role="alert" className="text-sm font-medium text-berry-600">{errors.options}</p>}
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">Xususiyatlar</legend>
              {draft.attributes.map((a, i) => (
                <div key={i} className="flex gap-2">
                  <input className="field max-w-44" aria-label={`Xususiyat ${i + 1} nomi`} placeholder="Nomi" value={a.label} onChange={(e) => set({ attributes: draft.attributes.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                  <input className="field" aria-label={`Xususiyat ${i + 1} qiymati`} placeholder="Qiymati" value={a.value} onChange={(e) => set({ attributes: draft.attributes.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} />
                  <button type="button" className="icon-btn" aria-label={`Xususiyat ${i + 1}ni olib tashlash`} onClick={() => set({ attributes: draft.attributes.filter((_, j) => j !== i) })}><X size={17} aria-hidden /></button>
                </div>
              ))}
              <button type="button" className="btn btn-glass" onClick={() => set({ attributes: [...draft.attributes, { label: '', value: '' }] })}><Plus size={16} aria-hidden />Xususiyat qoʻshish</button>
            </fieldset>
          </div>
        </Panel>
        {Object.keys(errors).length > 0 && <Notice tone="danger" role="alert">Formada xatolar bor: qizil matnli maydonlarni toʻgʻrilang.</Notice>}
        <div className="flex flex-wrap gap-2"><button type="submit" className="btn btn-primary">Saqlash</button><Link to="/admin/mahsulotlar" className="btn btn-glass">Bekor qilish</Link></div>
      </form>
    </AdminPage>
  )
}
