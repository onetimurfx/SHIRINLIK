import { Plus, X } from 'lucide-react'
import type { ProductOption } from '../../domain/types'

/** Parametrlar (oʻlcham, taʼm…) va ularning variantlarini tahrirlash. Birinchi variant — standart, narxi 0. */
export function OptionsEditor({ value, onChange }: { value: ProductOption[]; onChange: (next: ProductOption[]) => void }) {
  const setOption = (i: number, patch: Partial<ProductOption>) => onChange(value.map((o, j) => (j === i ? { ...o, ...patch } : o)))
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">Parametrlar</legend>
      <p className="text-sm text-muted">Masalan: “Oʻlcham” — 1 kg, 1,5 kg. Birinchi variant standart (qoʻshimcha narx yoʻq).</p>
      {value.map((o, i) => (
        <div key={i} className="rounded-2xl bg-white/60 p-3">
          <div className="flex gap-2">
            <input className="field" aria-label={`Parametr ${i + 1} nomi`} placeholder="Parametr nomi" value={o.name} onChange={(e) => setOption(i, { name: e.target.value })} />
            <button type="button" className="icon-btn" aria-label={`Parametr ${i + 1}ni olib tashlash`} onClick={() => onChange(value.filter((_, j) => j !== i))}><X size={17} aria-hidden /></button>
          </div>
          <ul className="mt-2 space-y-2">
            {o.choices.map((c, k) => (
              <li key={k} className="flex gap-2">
                <input className="field" aria-label={`Parametr ${i + 1}, variant ${k + 1} nomi`} placeholder="Variant" value={c.label} onChange={(e) => setOption(i, { choices: o.choices.map((x, m) => (m === k ? { ...x, label: e.target.value } : x)) })} />
                <input className="field max-w-36" inputMode="numeric" aria-label={`Parametr ${i + 1}, variant ${k + 1}: qoʻshimcha narx`} placeholder="+ soʻm" disabled={k === 0} value={k === 0 ? '0' : String(c.priceDelta || '')} onChange={(e) => setOption(i, { choices: o.choices.map((x, m) => (m === k ? { ...x, priceDelta: Number(e.target.value.replace(/\D/g, '')) || 0 } : x)) })} />
                <button type="button" className="icon-btn" aria-label={`Variant ${k + 1}ni olib tashlash`} onClick={() => setOption(i, { choices: o.choices.filter((_, m) => m !== k) })}><X size={17} aria-hidden /></button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-glass mt-2" onClick={() => setOption(i, { choices: [...o.choices, { id: '', label: '', priceDelta: 0 }] })}><Plus size={16} aria-hidden />Variant</button>
        </div>
      ))}
      <button type="button" className="btn btn-glass" onClick={() => onChange([...value, { id: '', name: '', choices: [{ id: '', label: '', priceDelta: 0 }] }])}><Plus size={16} aria-hidden />Parametr qoʻshish</button>
    </fieldset>
  )
}
