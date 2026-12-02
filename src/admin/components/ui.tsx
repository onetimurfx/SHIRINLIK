import { ImagePlus, Trash2 } from 'lucide-react'
import { useId, useState, type ChangeEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { fileToDataUrl, ImageError, isDataUrl } from '../../lib/images'
import { imageUrl } from '../../lib/format'
import type { LucideIcon } from 'lucide-react'

export function AdminPage({ title, intro, actions, children }: { title: string; intro?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="page-enter">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl text-berry-900 sm:text-4xl">{title}</h1>
          {intro && <p className="mt-1.5 max-w-2xl text-muted">{intro}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>
      {children}
    </div>
  )
}

export function Panel({ title, description, actions, children, className = '' }: { title?: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card p-5 sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="text-xl sm:text-2xl">{title}</h2>}
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

const tones = { info: 'bg-berry-50 text-ink', warn: 'bg-amber-50 text-amber-950 ring-1 ring-amber-200', success: 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200', danger: 'bg-red-50 text-red-950 ring-1 ring-red-200' }

export function Notice({ tone = 'info', children, role }: { tone?: keyof typeof tones; children: ReactNode; role?: 'alert' | 'status' }) {
  return <div role={role} className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${tones[tone]}`}>{children}</div>
}

export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (value: boolean) => void; label: string; description?: string }) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p id={id} className="font-semibold">{label}</p>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      <button type="button" role="switch" aria-checked={checked} aria-labelledby={id} onClick={() => onChange(!checked)} className={`relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300 ${checked ? 'bg-berry-600' : 'bg-berry-200'}`}>
        <span className={`absolute top-1 left-1 size-6 rounded-full bg-white shadow-md transition-transform duration-300 ${checked ? 'translate-x-6' : ''}`} />
      </button>
    </div>
  )
}

export function SelectField({ label, value, onChange, options, error, hint }: { label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; error?: string; hint?: string }) {
  const id = useId()
  const note = error ?? hint
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <select id={id} className="field" value={value} aria-invalid={error ? true : undefined} aria-describedby={note ? `${id}-note` : undefined} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {note && <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'font-medium text-berry-600' : 'text-muted'}`}>{note}</p>}
    </div>
  )
}

export function ColorField({ label, value, onChange, presets, warning }: { label: string; value: string; onChange: (hex: string) => void; presets: { name: string; hex: string }[]; warning?: string }) {
  const id = useId()
  const [text, setText] = useState(value)
  const [lastValue, setLastValue] = useState(value)
  if (value !== lastValue) {
    setLastValue(value)
    setText(value)
  }
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <div className="flex items-center gap-3">
        <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-12 w-16 shrink-0 cursor-pointer rounded-2xl border border-berry-200 bg-white p-1" />
        <input aria-label={`${label}: HEX kodi`} className="field max-w-36 font-mono uppercase" value={text} maxLength={7} onChange={(e) => { setText(e.target.value); if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onChange(e.target.value.toLowerCase()) }} onBlur={() => setText(value)} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`${label}: tayyor ranglar`}>
        {presets.map((p) => (
          <button key={p.hex} type="button" title={p.name} aria-label={p.name} aria-pressed={p.hex.toLowerCase() === value.toLowerCase()} onClick={() => onChange(p.hex)} className="size-9 rounded-full border-2 border-white shadow-md ring-2 ring-transparent aria-pressed:ring-berry-600" style={{ background: p.hex }} />
        ))}
      </div>
      {warning && <p className="mt-2 text-sm font-medium text-amber-800">{warning}</p>}
    </div>
  )
}

interface ImageInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  maxSide?: number
  transparent?: boolean
  hint?: string
  error?: string
  /** Oldindan koʻrish qutisi shakli. */
  previewClass?: string
}

/** Rasm yuklash (kichraytirib saqlanadi) yoki havola kiritish. */
export function ImageInput({ label, value, onChange, maxSide = 1200, transparent, hint, error, previewClass = 'size-24 rounded-2xl' }: ImageInputProps) {
  const id = useId()
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const [broken, setBroken] = useState<string | null>(null)

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setProblem('')
    try {
      onChange(await fileToDataUrl(file, { maxSide, transparent }))
    } catch (err) {
      setProblem(err instanceof ImageError ? err.message : 'Rasmni yuklab boʻlmadi.')
    } finally {
      setBusy(false)
    }
  }
  const note = problem || error
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      <div className="flex flex-wrap items-start gap-3">
        <div className={`grid shrink-0 place-items-center overflow-hidden bg-berry-50 text-berry-300 ring-1 ring-berry-100 ${previewClass}`}>
          {value && broken !== value ? <img src={imageUrl(value, 400)} alt="" onError={() => setBroken(value)} className={`size-full ${transparent ? 'object-contain p-1' : 'object-cover'}`} /> : <ImagePlus aria-hidden />}
        </div>
        <div className="min-w-0 flex-1 basis-56 space-y-2">
          <div className="flex flex-wrap gap-2">
            <label className="btn btn-glass min-h-11! cursor-pointer px-4! has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-berry-500">
              <ImagePlus size={17} aria-hidden />
              {busy ? 'Yuklanmoqda…' : 'Rasm yuklash'}
              <input type="file" accept="image/*" className="sr-only" aria-label={`${label}: rasm tanlash`} disabled={busy} onChange={(e) => void pick(e)} />
            </label>
            {value && (
              <button type="button" className="btn btn-glass min-h-11! px-4!" onClick={() => { onChange(''); setProblem('') }}>
                <Trash2 size={17} aria-hidden />
                Olib tashlash
              </button>
            )}
          </div>
          <input id={id} className="field min-h-11!" placeholder="yoki rasm havolasi: https://…" aria-label={`${label}: rasm havolasi`} value={isDataUrl(value) ? '' : value} onChange={(e) => onChange(e.target.value.trim())} />
          {isDataUrl(value) && <p className="text-sm text-muted">Yuklangan rasm ishlatilmoqda.</p>}
        </div>
      </div>
      {note ? <p role="alert" className="mt-1.5 text-sm font-medium text-berry-600">{note}</p> : hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  )
}

export function StatCard({ label, value, hint, to, icon: Icon }: { label: string; value: ReactNode; hint?: string; to?: string; icon: LucideIcon }) {
  const body = (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-berry-600 shadow-md shadow-berry-200/60"><Icon size={21} aria-hidden /></span>
      <span className="min-w-0">
        <span className="block text-sm text-muted">{label}</span>
        <span className="block font-display text-3xl leading-tight font-semibold tabular-nums">{value}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </>
  )
  const cls = 'card flex items-center gap-4 p-4'
  return to ? <Link to={to} className={`${cls} hover:bg-white`}>{body}</Link> : <div className={cls}>{body}</div>
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-berry-200 bg-white/50 px-4 py-8 text-center text-muted">{children}</p>
}
