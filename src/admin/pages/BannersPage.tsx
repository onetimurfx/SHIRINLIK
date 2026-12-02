import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Field } from '../../components/ui/Field'
import type { Banner } from '../../domain/types'
import { useSite } from '../../store/SiteProvider'
import { useToast } from '../../store/ToastProvider'
import { AdminPage, Empty, ImageInput, Notice, Panel } from '../components/ui'
import { validateBanner, type BannerDraft } from '../logic/forms'
import { moveItem, nextOrder, removeById, sortedByOrder, upsertById } from '../logic/ops'

const blank = (): BannerDraft => ({ id: null, title: '', subtitle: '', image: '', buttonLabel: 'Katalogni koʻrish', buttonLink: '/katalog', active: true })

export function BannersPage() {
  const { site, update } = useSite()
  const toast = useToast()
  const [draft, setDraft] = useState<BannerDraft | null>(null)
  const [errors, setErrors] = useState<ReturnType<typeof validateBanner>>({})
  const banners = sortedByOrder(site.banners)
  const activeCount = banners.filter((b) => b.active).length

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!draft) return
    const err = validateBanner(draft)
    setErrors(err)
    if (Object.keys(err).length) return
    update((s) => {
      const old = s.banners.find((b) => b.id === draft.id)
      const banner: Banner = { id: old?.id ?? `banner-${Date.now().toString(36)}`, title: draft.title.trim(), subtitle: draft.subtitle.trim(), image: draft.image, buttonLabel: draft.buttonLabel.trim(), buttonLink: draft.buttonLink.trim(), active: draft.active, order: old?.order ?? nextOrder(s.banners) }
      return { ...s, banners: upsertById(s.banners, banner) }
    })
    toast(draft.id ? 'Banner saqlandi' : 'Banner qoʻshildi')
    setDraft(null)
  }

  return (
    <AdminPage title="Bannerlar" intro="Bosh sahifaning yuqori qismidagi tanishtiruv bannerlari. Bir nechta faol banner avtomatik almashib turadi." actions={<button type="button" className="btn btn-primary" onClick={() => { setErrors({}); setDraft(blank()) }}><Plus size={18} aria-hidden />Banner qoʻshish</button>}>
      {activeCount === 0 && <div className="mb-4"><Notice tone="warn" role="status">Faol banner yoʻq: bosh sahifada standart banner koʻrsatiladi.</Notice></div>}
      {draft && (
        <Panel title={draft.id ? 'Bannerni tahrirlash' : 'Yangi banner'} className="mb-6">
          <form onSubmit={save} className="space-y-4" noValidate>
            <Field label="Sarlavha" value={draft.title} error={errors.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            <Field label="Matn" multiline value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} />
            <ImageInput label="Banner rasmi" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} maxSide={1400} previewClass="h-24 w-40 rounded-2xl" hint="Rasm boʻlmasa, rangli fon ishlatiladi." />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tugma matni" value={draft.buttonLabel} onChange={(e) => setDraft({ ...draft, buttonLabel: e.target.value })} />
              <Field label="Tugma havolasi" value={draft.buttonLink} error={errors.buttonLink} hint="Masalan: /katalog/tortlar" onChange={(e) => setDraft({ ...draft, buttonLink: e.target.value })} />
            </div>
            <label className="flex items-center gap-3 font-medium"><input type="checkbox" className="size-5 accent-berry-600" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />Bosh sahifada koʻrsatish</label>
            <div className="flex flex-wrap gap-2"><button type="submit" className="btn btn-primary">Saqlash</button><button type="button" className="btn btn-glass" onClick={() => setDraft(null)}>Bekor qilish</button></div>
          </form>
        </Panel>
      )}
      {banners.length === 0 ? <Empty>Banner yoʻq. Birinchisini qoʻshing.</Empty> : (
        <ul className="space-y-2">
          {banners.map((b, i) => (
            <li key={b.id} className="card flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
              <div className="h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-berry-100">{b.image && <img src={b.image.startsWith('http') ? `${b.image}?auto=format&fit=crop&w=300&q=70` : b.image} alt="" className="size-full object-cover" />}</div>
              <div className="min-w-0 flex-1 basis-40">
                <p className="truncate font-semibold">{b.title} {!b.active && <span className="ml-1 rounded-full bg-berry-100 px-2 py-0.5 text-xs font-medium text-berry-700">Oʻchiq</span>}</p>
                <p className="truncate text-sm text-muted">{b.subtitle || 'Matn yoʻq'}</p>
              </div>
              <div className="flex gap-1">
                <button type="button" className="icon-btn" aria-label={`${b.title}: yuqoriga`} disabled={i === 0} onClick={() => update((s) => ({ ...s, banners: moveItem(s.banners, b.id, -1) }))}><ArrowUp size={17} aria-hidden /></button>
                <button type="button" className="icon-btn" aria-label={`${b.title}: pastga`} disabled={i === banners.length - 1} onClick={() => update((s) => ({ ...s, banners: moveItem(s.banners, b.id, 1) }))}><ArrowDown size={17} aria-hidden /></button>
                <button type="button" className="icon-btn" aria-label={b.active ? `${b.title}: oʻchirib qoʻyish` : `${b.title}: yoqish`} onClick={() => update((s) => ({ ...s, banners: upsertById(s.banners, { ...b, active: !b.active }) }))}>{b.active ? <Eye size={17} aria-hidden /> : <EyeOff size={17} aria-hidden />}</button>
                <button type="button" className="icon-btn" aria-label={`${b.title}: tahrirlash`} onClick={() => { setErrors({}); setDraft({ id: b.id, title: b.title, subtitle: b.subtitle, image: b.image, buttonLabel: b.buttonLabel, buttonLink: b.buttonLink, active: b.active }) }}><Pencil size={17} aria-hidden /></button>
                <button type="button" className="icon-btn" aria-label={`${b.title}: oʻchirish`} onClick={() => { update((s) => ({ ...s, banners: removeById(s.banners, b.id) })); toast('Banner oʻchirildi') }}><Trash2 size={17} aria-hidden /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  )
}
