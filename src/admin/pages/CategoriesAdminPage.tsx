import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Field } from '../../components/ui/Field'
import { useCatalog } from '../../store/CatalogProvider'
import { useToast } from '../../store/ToastProvider'
import type { Category } from '../../domain/types'
import { ImageInput, AdminPage, Panel, Notice, Empty, SelectField } from '../components/ui'
import { autoCategorySlug, categoryId, validateCategory, type CategoryDraft } from '../logic/forms'
import { deleteCategory, moveItem, nextOrder, sortedByOrder, upsertCategory } from '../logic/ops'

const blank = (): CategoryDraft => ({ id: null, name: '', slug: '', description: '', image: '', visible: true })

export function CategoriesAdminPage() {
  const { rawCatalog, setCatalog } = useCatalog()
  const toast = useToast()
  const [draft, setDraft] = useState<CategoryDraft | null>(null)
  const [slugTouched, setSlugTouched] = useState(false)
  const [errors, setErrors] = useState<ReturnType<typeof validateCategory>>({})
  const [removing, setRemoving] = useState<Category | null>(null)
  const [target, setTarget] = useState('')
  const cats = sortedByOrder(rawCatalog.categories)
  const count = (id: string) => rawCatalog.products.filter((p) => p.categoryId === id).length

  const open = (c?: Category) => {
    setErrors({})
    setSlugTouched(!!c)
    setDraft(c ? { id: c.id, name: c.name, slug: c.slug, description: c.description, image: c.image, visible: c.visible } : blank())
  }
  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!draft) return
    const err = validateCategory(draft, rawCatalog.categories)
    setErrors(err)
    if (Object.keys(err).length) return
    const existing = rawCatalog.categories.find((c) => c.id === draft.id)
    const category: Category = existing
      ? { ...existing, name: draft.name.trim(), slug: draft.slug, description: draft.description.trim(), image: draft.image, visible: draft.visible }
      : { id: categoryId(draft.slug, rawCatalog.categories), slug: draft.slug, name: draft.name.trim(), description: draft.description.trim(), image: draft.image, order: nextOrder(rawCatalog.categories), visible: draft.visible }
    setCatalog((c) => upsertCategory(c, category))
    toast(existing ? 'Kategoriya saqlandi' : 'Kategoriya yaratildi')
    setDraft(null)
  }
  const confirmRemove = () => {
    if (!removing) return
    const next = deleteCategory(rawCatalog, removing.id, target || undefined)
    if (!next) return
    setCatalog(() => next)
    toast('Kategoriya oʻchirildi')
    setRemoving(null)
  }
  const others = (id: string) => cats.filter((c) => c.id !== id).map((c) => ({ value: c.id, label: c.name }))

  return (
    <AdminPage title="Kategoriyalar" intro="Yangi kategoriya yarating, tartibini va koʻrinishini boshqaring. Kod oʻzgartirish shart emas." actions={<button type="button" className="btn btn-primary" onClick={() => open()}><Plus size={18} aria-hidden />Kategoriya yaratish</button>}>
      {draft && (
        <Panel title={draft.id ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'} className="mb-6">
          <form onSubmit={save} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nomi" value={draft.name} error={errors.name} onChange={(e) => setDraft({ ...draft, name: e.target.value, slug: slugTouched ? draft.slug : autoCategorySlug(e.target.value) })} />
              <Field label="Havola (slug)" value={draft.slug} error={errors.slug} hint="Manzilda koʻrinadi: /katalog/havola" onChange={(e) => { setSlugTouched(true); setDraft({ ...draft, slug: e.target.value.toLowerCase() }) }} />
            </div>
            <Field label="Tavsif" multiline value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            <ImageInput label="Kategoriya rasmi" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} maxSide={900} previewClass="h-24 w-32 rounded-2xl" />
            <label className="flex items-center gap-3 font-medium"><input type="checkbox" className="size-5 accent-berry-600" checked={draft.visible} onChange={(e) => setDraft({ ...draft, visible: e.target.checked })} />Doʻkonda koʻrsatish</label>
            <div className="flex flex-wrap gap-2"><button type="submit" className="btn btn-primary">Saqlash</button><button type="button" className="btn btn-glass" onClick={() => setDraft(null)}>Bekor qilish</button></div>
          </form>
        </Panel>
      )}
      {removing && (
        <Panel title={`“${removing.name}” oʻchirilsinmi?`} className="mb-6">
          {count(removing.id) > 0 ? (
            <div className="space-y-3">
              <Notice tone="warn">Bu kategoriyada {count(removing.id)} ta mahsulot bor. Ularni boshqa kategoriyaga koʻchirmasdan oʻchirib boʻlmaydi.</Notice>
              <SelectField label="Mahsulotlar qayerga koʻchirilsin?" value={target} onChange={setTarget} options={[{ value: '', label: 'Kategoriyani tanlang…' }, ...others(removing.id)]} />
            </div>
          ) : <p className="text-muted">Kategoriya boʻsh, mahsulotlarga taʼsir qilmaydi.</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={count(removing.id) > 0 && !target} onClick={confirmRemove}>Oʻchirish</button>
            <button type="button" className="btn btn-glass" onClick={() => setRemoving(null)}>Qaytish</button>
          </div>
        </Panel>
      )}
      {cats.length === 0 ? <Empty>Hali kategoriya yoʻq. Birinchisini yarating.</Empty> : (
        <ul className="space-y-2">
          {cats.map((c, i) => (
            <li key={c.id} className="card flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
              <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-berry-50">{c.image && <img src={c.image.startsWith('http') ? `${c.image}?auto=format&fit=crop&w=160&q=70` : c.image} alt="" className="size-full object-cover" />}</div>
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate font-semibold">{c.name} {!c.visible && <span className="ml-1 rounded-full bg-berry-100 px-2 py-0.5 text-xs font-medium text-berry-700">Yashirin</span>}</p>
                <p className="text-sm text-muted">/{c.slug} · {count(c.id)} ta mahsulot</p>
              </div>
              <div className="flex gap-1">
                <button type="button" className="icon-btn" aria-label={`${c.name}: yuqoriga`} disabled={i === 0} onClick={() => setCatalog((x) => ({ ...x, categories: moveItem(x.categories, c.id, -1) }))}><ArrowUp size={17} aria-hidden /></button>
                <button type="button" className="icon-btn" aria-label={`${c.name}: pastga`} disabled={i === cats.length - 1} onClick={() => setCatalog((x) => ({ ...x, categories: moveItem(x.categories, c.id, 1) }))}><ArrowDown size={17} aria-hidden /></button>
                <button type="button" className="icon-btn" aria-label={c.visible ? `${c.name}: yashirish` : `${c.name}: koʻrsatish`} onClick={() => setCatalog((x) => upsertCategory(x, { ...c, visible: !c.visible }))}>{c.visible ? <Eye size={17} aria-hidden /> : <EyeOff size={17} aria-hidden />}</button>
                <button type="button" className="icon-btn" aria-label={`${c.name}: tahrirlash`} onClick={() => open(c)}><Pencil size={17} aria-hidden /></button>
                <button type="button" className="icon-btn" aria-label={`${c.name}: oʻchirish`} onClick={() => { setTarget(''); setRemoving(c) }}><Trash2 size={17} aria-hidden /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  )
}
