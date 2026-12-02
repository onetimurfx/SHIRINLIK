import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Field } from '../../components/ui/Field'
import type { ProductOption, ProductType } from '../../domain/types'
import { slugify } from '../../lib/slug'
import { useCatalog } from '../../store/CatalogProvider'
import { useSite } from '../../store/SiteProvider'
import { useToast } from '../../store/ToastProvider'
import { AdminPage, Empty, Panel } from '../components/ui'
import { OptionsEditor } from '../components/OptionsEditor'
import { finalizeOptions } from '../logic/productForm'
import { removeById, upsertById } from '../logic/ops'

interface Draft { id: string | null; name: string; unit: string; labels: string[]; options: ProductOption[] }

export function TypesPage() {
  const { site, update } = useSite()
  const { rawCatalog } = useCatalog()
  const toast = useToast()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [error, setError] = useState('')
  const types = site.productTypes
  const used = (id: string) => rawCatalog.products.filter((p) => p.typeId === id).length

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!draft) return
    if (draft.name.trim().length < 2) return setError('Tur nomini kiriting.')
    if (draft.options.some((o) => !o.name.trim() || o.choices.length === 0 || o.choices.some((c) => !c.label.trim()))) return setError('Parametr va variant nomlari boʻsh boʻlmasin.')
    let id = draft.id
    if (!id) {
      const taken = new Set(types.map((t) => t.id))
      const base = slugify(draft.name) || 'tur'
      id = base
      for (let i = 2; taken.has(id); i += 1) id = `${base}-${i}`
    }
    const type: ProductType = { id, name: draft.name.trim(), unit: draft.unit.trim() || 'dona', attributeLabels: draft.labels.map((l) => l.trim()).filter(Boolean), options: finalizeOptions(draft.options) }
    update((s) => ({ ...s, productTypes: upsertById(s.productTypes, type) }))
    toast(draft.id ? 'Tur saqlandi' : 'Tur yaratildi')
    setDraft(null)
    setError('')
  }

  return (
    <AdminPage title="Mahsulot turlari" intro="Tur — yangi mahsulot uchun shablon: oʻlchov birligi, xususiyatlar va parametrlar (masalan, tort oʻlchami). Yangi tur qoʻshish uchun kod kerak emas." actions={<button type="button" className="btn btn-primary" onClick={() => { setError(''); setDraft({ id: null, name: '', unit: 'dona', labels: [], options: [] }) }}><Plus size={18} aria-hidden />Tur yaratish</button>}>
      {draft && (
        <Panel title={draft.id ? 'Turni tahrirlash' : 'Yangi tur'} className="mb-6">
          <form onSubmit={save} className="space-y-5" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nomi" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              <Field label="Oʻlchov birligi" value={draft.unit} hint="dona, quti, kg, porsiya…" onChange={(e) => setDraft({ ...draft, unit: e.target.value })} />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">Xususiyat nomlari</legend>
              <p className="text-sm text-muted">Mahsulot sahifasida jadval qatori boʻladi (masalan: Tarkibi, Vazni).</p>
              {draft.labels.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <input className="field" aria-label={`Xususiyat ${i + 1}`} value={l} onChange={(e) => setDraft({ ...draft, labels: draft.labels.map((x, j) => (j === i ? e.target.value : x)) })} />
                  <button type="button" className="icon-btn" aria-label={`Xususiyat ${i + 1}ni olib tashlash`} onClick={() => setDraft({ ...draft, labels: draft.labels.filter((_, j) => j !== i) })}><X size={17} aria-hidden /></button>
                </div>
              ))}
              <button type="button" className="btn btn-glass" onClick={() => setDraft({ ...draft, labels: [...draft.labels, ''] })}><Plus size={16} aria-hidden />Xususiyat qoʻshish</button>
            </fieldset>
            <OptionsEditor value={draft.options} onChange={(options) => setDraft({ ...draft, options })} />
            {error && <p role="alert" className="text-sm font-medium text-berry-600">{error}</p>}
            <div className="flex flex-wrap gap-2"><button type="submit" className="btn btn-primary">Saqlash</button><button type="button" className="btn btn-glass" onClick={() => setDraft(null)}>Bekor qilish</button></div>
          </form>
        </Panel>
      )}
      {types.length === 0 ? <Empty>Tur yoʻq. Mahsulotni turisiz ham qoʻshish mumkin.</Empty> : (
        <ul className="space-y-2">
          {types.map((t) => (
            <li key={t.id} className="card flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1 basis-48">
                <p className="font-semibold">{t.name}</p>
                <p className="text-sm text-muted">Birlik: {t.unit} · {t.attributeLabels.length} xususiyat · {t.options.length} parametr · {used(t.id)} ta mahsulot</p>
              </div>
              <div className="flex gap-1">
                <button type="button" className="icon-btn" aria-label={`${t.name}: tahrirlash`} onClick={() => { setError(''); setDraft({ id: t.id, name: t.name, unit: t.unit, labels: [...t.attributeLabels], options: JSON.parse(JSON.stringify(t.options)) as ProductOption[] }) }}><Pencil size={17} aria-hidden /></button>
                <button type="button" className="icon-btn" aria-label={`${t.name}: oʻchirish`} onClick={() => { update((s) => ({ ...s, productTypes: removeById(s.productTypes, t.id) })); toast('Tur oʻchirildi (mahsulotlar saqlanadi)') }}><Trash2 size={17} aria-hidden /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  )
}
