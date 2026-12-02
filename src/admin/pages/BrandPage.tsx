import { useState } from 'react'
import { Field } from '../../components/ui/Field'
import type { Brand } from '../../domain/types'
import { useSite } from '../../store/SiteProvider'
import { AdminPage, ImageInput, Notice, Panel } from '../components/ui'

export function BrandPage() {
  const { site, update } = useSite()
  const { brand } = site
  // Nom boʻsh qoldirilsa saytda standart nom koʻrinadi, lekin maydonda yozilgani qoladi.
  const [name, setName] = useState(brand.name)
  const set = <K extends keyof Brand>(key: K, value: Brand[K]) => update((s) => ({ ...s, brand: { ...s.brand, [key]: value } }))
  const text = (key: Exclude<keyof Brand, 'logo'>, label: string, extra: { hint?: string; multiline?: boolean; type?: string; placeholder?: string } = {}) =>
    extra.multiline
      ? <Field label={label} multiline hint={extra.hint} value={brand[key]} onChange={(e) => set(key, e.target.value)} />
      : <Field label={label} hint={extra.hint} type={extra.type} placeholder={extra.placeholder} value={brand[key]} onChange={(e) => set(key, e.target.value)} />
  return (
    <AdminPage title="Brend va logo" intro="Doʻkon nomi, logotip va aloqa maʼlumotlari. Oʻzgarishlar darhol saqlanadi va saytda koʻrinadi.">
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Nomi va logotip">
          <div className="space-y-4">
            <Field label="Doʻkon nomi" value={name} maxLength={30} error={name.trim() ? undefined : 'Nom boʻsh boʻlsa, standart nom ishlatiladi.'} onChange={(e) => { setName(e.target.value); set('name', e.target.value) }} />
            {text('tagline', 'Qisqa tavsif', { multiline: true })}
            <ImageInput label="Logotip" value={brand.logo} onChange={(v) => set('logo', v)} maxSide={256} transparent hint="Kvadrat, shaffof fonli PNG yoki SVG yaxshi. Brauzer yorligʻi (favicon) ham shu boʻladi." />
          </div>
        </Panel>
        <Panel title="Aloqa" description="Mahsulot sahifasida va pastki qismda koʻrinadi.">
          <div className="space-y-4">
            {text('phone', 'Telefon', { type: 'tel', placeholder: '+998 90 123 45 67' })}
            {text('address', 'Manzil')}
            {text('workingHours', 'Ish vaqti')}
            {text('telegram', 'Telegram', { placeholder: '@shirinlik', hint: 'Foydalanuvchi nomi yoki havola.' })}
            {text('instagram', 'Instagram', { placeholder: '@shirinlik' })}
          </div>
        </Panel>
      </div>
      <div className="mt-6"><Notice>Hozir qoʻshilgan matnlar demo uchun: haqiqiy telefon va manzilni mijoz maʼlumotlariga almashtiring.</Notice></div>
    </AdminPage>
  )
}
