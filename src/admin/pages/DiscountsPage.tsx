import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Field } from '../../components/ui/Field'
import { countAffected, discountTargetNames } from '../../domain/pricing'
import type { Discount } from '../../domain/types'
import { useCatalog } from '../../store/CatalogProvider'
import { useSite } from '../../store/SiteProvider'
import { useToast } from '../../store/ToastProvider'
import { AdminPage, Empty, Notice, Panel, SelectField, Switch } from '../components/ui'
import { discountStatus, discountStatusLabel, validateDiscount, type DiscountDraft } from '../logic/forms'
import { removeById, upsertById } from '../logic/ops'
import { todayKey } from '../logic/productForm'

const blank = (): DiscountDraft => ({ id: null, name: '', percent: '10', scope: 'all', targetIds: [], active: true, startsAt: '', endsAt: '' })

export function DiscountsPage() {
  const { site, update } = useSite()
  const { rawCatalog } = useCatalog()
  const toast = useToast()
  const [draft, setDraft] = useState<DiscountDraft | null>(null)
  const [errors, setErrors] = useState<ReturnType<typeof validateDiscount>>({})
  const today = todayKey()

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!draft) return
    const err = validateDiscount(draft)
    setErrors(err)
    if (Object.keys(err).length) return
    const d: Discount = { id: draft.id ?? `chegirma-${Date.now().toString(36)}`, name: draft.name.trim(), percent: Number(draft.percent), scope: draft.scope, targetIds: draft.scope === 'all' ? [] : draft.targetIds, active: draft.active, startsAt: draft.startsAt, endsAt: draft.endsAt }
    update((s) => ({ ...s, discounts: upsertById(s.discounts, d) }))
    toast(draft.id ? 'Chegirma saqlandi' : 'Chegirma qoʻshildi')
    setDraft(null)
  }
  const toggleTarget = (id: string) => setDraft((d) => d && ({ ...d, targetIds: d.targetIds.includes(id) ? d.targetIds.filter((x) => x !== id) : [...d.targetIds, id] }))
  const options = draft?.scope === 'category' ? rawCatalog.categories.map((c) => ({ id: c.id, label: c.name })) : rawCatalog.products.map((p) => ({ id: p.id, label: p.name }))

  return (
    <AdminPage title="Chegirmalar" intro="Foizli chegirma butun doʻkonga, kategoriyaga yoki alohida mahsulotlarga qoʻllanadi. Eski narx doʻkonda avtomatik chiziladi." actions={<button type="button" className="btn btn-primary" onClick={() => { setErrors({}); setDraft(blank()) }}><Plus size={18} aria-hidden />Chegirma qoʻshish</button>}>
      {draft && (
        <Panel title={draft.id ? 'Chegirmani tahrirlash' : 'Yangi chegirma'} className="mb-6">
          <form onSubmit={save} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nomi" value={draft.name} error={errors.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              <Field label="Foiz (1–90)" inputMode="numeric" value={draft.percent} error={errors.percent} onChange={(e) => setDraft({ ...draft, percent: e.target.value })} />
              <SelectField label="Qayerga qoʻllanadi" value={draft.scope} onChange={(v) => setDraft({ ...draft, scope: v as Discount['scope'], targetIds: [] })} options={[{ value: 'all', label: 'Butun doʻkon' }, { value: 'category', label: 'Tanlangan kategoriyalar' }, { value: 'product', label: 'Tanlangan mahsulotlar' }]} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Boshlanishi" type="date" value={draft.startsAt} onChange={(e) => setDraft({ ...draft, startsAt: e.target.value })} />
                <Field label="Tugashi" type="date" value={draft.endsAt} error={errors.endsAt} onChange={(e) => setDraft({ ...draft, endsAt: e.target.value })} />
              </div>
            </div>
            {draft.scope !== 'all' && (
              <fieldset>
                <legend className="mb-1.5 text-sm font-semibold">{draft.scope === 'category' ? 'Kategoriyalar' : 'Mahsulotlar'}</legend>
                <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto">
                  {options.map((o) => <label key={o.id} className={`chip cursor-pointer ${draft.targetIds.includes(o.id) ? 'chip-active' : ''}`}><input type="checkbox" className="sr-only" checked={draft.targetIds.includes(o.id)} onChange={() => toggleTarget(o.id)} />{o.label}</label>)}
                </div>
                {errors.targets && <p role="alert" className="mt-1.5 text-sm font-medium text-berry-600">{errors.targets}</p>}
              </fieldset>
            )}
            <Switch checked={draft.active} onChange={(active) => setDraft({ ...draft, active })} label="Yoqilgan" description="Sanalar bo‘sh bo‘lsa, chegirma darhol va muddatsiz ishlaydi." />
            <div className="flex flex-wrap gap-2"><button type="submit" className="btn btn-primary">Saqlash</button><button type="button" className="btn btn-glass" onClick={() => setDraft(null)}>Bekor qilish</button></div>
          </form>
        </Panel>
      )}
      {site.discounts.length === 0 ? <Empty>Chegirma yoʻq.</Empty> : (
        <ul className="space-y-2">
          {site.discounts.map((d) => {
            const st = discountStatus(d, today)
            return (
              <li key={d.id} className="card flex flex-wrap items-center gap-3 p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white font-display text-lg font-bold text-berry-700 shadow-md shadow-berry-200/60">−{d.percent}%</span>
                <div className="min-w-0 flex-1 basis-48">
                  <p className="font-semibold">{d.name} <span className={`ml-1 rounded-full px-2 py-0.5 text-xs font-medium ${st === 'live' ? 'bg-emerald-100 text-emerald-900' : 'bg-berry-100 text-berry-700'}`}>{discountStatusLabel[st]}</span></p>
                  <p className="text-sm text-muted">{discountTargetNames(d, rawCatalog.categories, rawCatalog.products)} · {countAffected(d, rawCatalog.products)} ta mahsulot{d.startsAt || d.endsAt ? ` · ${d.startsAt || '…'} — ${d.endsAt || '…'}` : ''}</p>
                </div>
                <div className="flex gap-1">
                  <button type="button" className="icon-btn" aria-label={`${d.name}: ${d.active ? 'oʻchirib qoʻyish' : 'yoqish'}`} aria-pressed={d.active} onClick={() => update((s) => ({ ...s, discounts: upsertById(s.discounts, { ...d, active: !d.active }) }))}>{d.active ? 'ON' : 'OFF'}</button>
                  <button type="button" className="icon-btn" aria-label={`${d.name}: tahrirlash`} onClick={() => { setErrors({}); setDraft({ id: d.id, name: d.name, percent: String(d.percent), scope: d.scope, targetIds: [...d.targetIds], active: d.active, startsAt: d.startsAt, endsAt: d.endsAt }) }}><Pencil size={17} aria-hidden /></button>
                  <button type="button" className="icon-btn" aria-label={`${d.name}: oʻchirish`} onClick={() => { update((s) => ({ ...s, discounts: removeById(s.discounts, d.id) })); toast('Chegirma oʻchirildi') }}><Trash2 size={17} aria-hidden /></button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <div className="mt-4"><Notice>Bir mahsulotga bir nechta chegirma mos kelsa, eng kattasi qoʻllanadi.</Notice></div>
    </AdminPage>
  )
}
