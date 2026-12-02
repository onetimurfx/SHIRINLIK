import { RotateCcw } from 'lucide-react'
import { DEFAULT_THEME } from '../../config/siteDefaults'
import { backgroundReadable, isDefaultTheme, primaryReadable, themeVars } from '../../domain/theme'
import type { Theme } from '../../domain/types'
import { useSite } from '../../store/SiteProvider'
import { useToast } from '../../store/ToastProvider'
import { AdminPage, ColorField, ImageInput, Notice, Panel } from '../components/ui'
import type { CSSProperties } from 'react'

const primaries = [{ name: 'Malina (standart)', hex: '#b5144e' }, { name: 'Shokolad', hex: '#7a4a2b' }, { name: 'Pistachio', hex: '#4f7a3a' }, { name: 'Lavanda', hex: '#6b4bb0' }, { name: 'Okean', hex: '#1f6f8b' }, { name: 'Mandarin', hex: '#c2570c' }]
const backgrounds = [{ name: 'Krem (standart)', hex: '#fff6ec' }, { name: 'Pushti', hex: '#ffeef2' }, { name: 'Yalpiz', hex: '#eef8f1' }, { name: 'Osmon', hex: '#eef4fb' }, { name: 'Sut', hex: '#fffdf9' }]

export function DesignPage() {
  const { site, update, reset } = useSite()
  const toast = useToast()
  const { theme, banners } = site
  const setTheme = (patch: Partial<Theme>) => update((s) => ({ ...s, theme: { ...s.theme, ...patch } }))
  const first = [...banners].sort((a, b) => a.order - b.order).find((b) => b.active) ?? banners[0]
  const setBannerImage = (image: string) => update((s) => {
    const target = [...s.banners].sort((a, b) => a.order - b.order).find((b) => b.active) ?? s.banners[0]
    return target ? { ...s, banners: s.banners.map((b) => (b.id === target.id ? { ...b, image } : b)) } : s
  })
  const vars = themeVars(theme) as CSSProperties
  const bgWarn = !backgroundReadable(theme.primary, theme.background)
  return (
    <AdminPage title="Dizayn sozlamalari" intro="Ranglar va Liquid Glass shaffofligi. Oʻzgarishlar doʻkonda darhol koʻrinadi va brauzerda saqlanadi." actions={!isDefaultTheme(theme) && <button type="button" className="btn btn-glass" onClick={() => { update((s) => ({ ...s, theme: { ...DEFAULT_THEME } })); toast('Standart ranglar tiklandi') }}><RotateCcw size={17} aria-hidden />Standart ranglar</button>}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Ranglar">
          <div className="space-y-6">
            <ColorField label="Asosiy rang" value={theme.primary} onChange={(primary) => setTheme({ primary })} presets={primaries} warning={primaryReadable(theme.primary) ? undefined : 'Bu rangda oq matnli tugmalar yomon oʻqiladi. Toʻqroq rang tanlang.'} />
            <ColorField label="Fon rangi" value={theme.background} onChange={(background) => setTheme({ background })} presets={backgrounds} warning={bgWarn ? 'Fon rangi matn bilan yetarli farq qilmayapti.' : undefined} />
          </div>
        </Panel>
        <Panel title="Liquid Glass">
          <div className="space-y-5">
            <div>
              <label htmlFor="glass-opacity" className="mb-1.5 flex justify-between text-sm font-semibold"><span>Shaffoflik</span><span className="tabular-nums">{theme.glassOpacity}%</span></label>
              <input id="glass-opacity" type="range" min={20} max={100} step={1} value={theme.glassOpacity} onChange={(e) => setTheme({ glassOpacity: Number(e.target.value) })} className="w-full accent-berry-600" />
              <p className="text-sm text-muted">Past qiymat — shishaga oʻxshash shaffof, yuqori — zichroq.</p>
            </div>
            <div>
              <label htmlFor="glass-blur" className="mb-1.5 flex justify-between text-sm font-semibold"><span>Xiralik</span><span className="tabular-nums">{theme.glassBlur}px</span></label>
              <input id="glass-blur" type="range" min={0} max={40} step={1} value={theme.glassBlur} onChange={(e) => setTheme({ glassBlur: Number(e.target.value) })} className="w-full accent-berry-600" />
            </div>
          </div>
        </Panel>
        <Panel title="Banner rasmi" description="Bosh sahifadagi birinchi faol banner rasmi. Hammasini “Bannerlar” boʻlimida boshqarasiz.">
          {first ? <ImageInput label={`Banner: ${first.title}`} value={first.image} onChange={setBannerImage} maxSide={1400} previewClass="h-24 w-40 rounded-2xl" /> : <Notice>Banner yoʻq. “Bannerlar” boʻlimida qoʻshing.</Notice>}
        </Panel>
        <Panel title="Oldindan koʻrish" description="Joriy ranglar va shaffoflik bilan namuna.">
          <div className="backdrop-box rounded-3xl p-6" style={vars}>
            <div className="card p-5">
              <p className="font-display text-xl font-semibold text-berry-900">{site.brand.name}</p>
              <p className="mt-1 text-sm text-muted">Qoʻlda tayyorlangan shirinliklar</p>
              <div className="mt-4 flex flex-wrap gap-2"><span className="btn btn-primary">Katalog</span><span className="btn btn-glass">Kategoriyalar</span></div>
            </div>
          </div>
        </Panel>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-glass" onClick={() => { reset(); toast('Barcha sayt sozlamalari tiklandi') }}>Barcha sayt sozlamalarini tiklash</button>
        <span className="text-sm text-muted">Brend, banner, chegirma va ranglar boshlangʻich holatga qaytadi. Katalog oʻzgarmaydi.</span>
      </div>
    </AdminPage>
  )
}
