import { Download, RotateCcw, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { featureList } from '../../config/siteDefaults'
import { analytics } from '../../services/analytics'
import { storage } from '../../services/storage'
import { useCatalog } from '../../store/CatalogProvider'
import { useSite } from '../../store/SiteProvider'
import { useToast } from '../../store/ToastProvider'
import { ConfirmButton } from '../../components/ui/ConfirmButton'
import { AdminPage, Notice, Panel, Switch } from '../components/ui'
import { createBackup, parseBackup } from '../logic/backup'

export function SystemPage() {
  const { site, update, replace, reset } = useSite()
  const { rawCatalog, setCatalog, resetCatalog } = useCatalog()
  const toast = useToast()
  const file = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const used = Math.round(storage.usedChars() / 1024)

  const exportBackup = () => {
    const text = JSON.stringify(createBackup(rawCatalog, site, analytics.load(), new Date()), null, 2)
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `shirinlik-zaxira-${new Date().toISOString().slice(0, 10)}.json`
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('Zaxira nusxa yuklab olindi')
  }
  const importBackup = async (f: File | undefined) => {
    if (!f) return
    const parsed = parseBackup(await f.text())
    if (!parsed.ok) { setError(parsed.error); return }
    setError('')
    setCatalog(() => parsed.catalog)
    replace(parsed.site)
    if (parsed.analytics) analytics.save(parsed.analytics)
    toast('Zaxira nusxa tiklandi')
  }

  return (
    <AdminPage title="Tizim" intro="Kelajak modullari, zaxira nusxa va boshlangʻich holatga qaytarish.">
      <div className="space-y-6">
        <Panel title="Modullar" description="Hozircha yashirin imkoniyatlar. Yoqsangiz, doʻkonda tegishli tugma va sahifalar paydo boʻladi.">
          <div className="space-y-4">
            {featureList.map((f) => <Switch key={f.id} label={f.label} description={f.description} checked={site.features[f.id]} onChange={(v) => update((s) => ({ ...s, features: { ...s.features, [f.id]: v } }))} />)}
          </div>
        </Panel>
        <Panel title="Zaxira nusxa" description="Katalog, sozlamalar va statistikani bitta JSON faylga saqlang yoki shu fayldan tiklang.">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-glass" onClick={exportBackup}><Download size={17} aria-hidden />Yuklab olish</button>
            <button type="button" className="btn btn-glass" onClick={() => file.current?.click()}><Upload size={17} aria-hidden />Fayldan tiklash</button>
            <input ref={file} type="file" accept="application/json,.json" className="sr-only" aria-label="Zaxira faylini tanlash" onChange={(e) => { void importBackup(e.target.files?.[0]); e.target.value = '' }} />
          </div>
          {error && <p role="alert" className="mt-3 text-sm font-medium text-berry-600">{error}</p>}
          <p className="mt-3 text-sm text-muted">Brauzer xotirasidan foydalanilgan hajm: ~{used} KB (taxminan 5 000 KB dan).</p>
        </Panel>
        <Panel title="Boshlangʻich holat">
          <div className="space-y-4">
            <ConfirmButton label="Katalogni boshlangʻich holatga qaytarish" question="Qoʻshilgan va tahrirlangan mahsulotlar, kategoriyalar oʻchadi. Davom etilsinmi?" confirmLabel="Ha, qaytarish" onConfirm={() => { resetCatalog(); toast('Katalog tiklandi') }} />
            <ConfirmButton label="Sayt sozlamalarini qaytarish" question="Brend, ranglar, bannerlar va chegirmalar standartga qaytadi." confirmLabel="Ha, qaytarish" onConfirm={() => { reset(); toast('Sozlamalar tiklandi') }} />
          </div>
          <div className="mt-4"><Notice><RotateCcw size={14} className="mr-1 inline" aria-hidden />Maʼlumotlar faqat shu brauzerda saqlanadi: boshqa qurilmada yoki brauzerda koʻrinmaydi.</Notice></div>
        </Panel>
      </div>
    </AdminPage>
  )
}
