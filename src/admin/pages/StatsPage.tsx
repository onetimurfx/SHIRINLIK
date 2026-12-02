import { useState } from 'react'
import { lastDays, sampleAnalytics, topEntries, totalViews } from '../../domain/stats'
import { analytics } from '../../services/analytics'
import { useCatalog } from '../../store/CatalogProvider'
import { useToast } from '../../store/ToastProvider'
import { AdminPage, Empty, Notice, Panel } from '../components/ui'

function Bars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate">{r.label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-berry-100"><span className="block h-full rounded-full bg-berry-600" style={{ width: `${(r.value / max) * 100}%` }} /></span>
          <span className="font-semibold tabular-nums">{r.value}</span>
        </li>
      ))}
    </ul>
  )
}

export function StatsPage() {
  const { rawCatalog } = useCatalog()
  const toast = useToast()
  const [data, setData] = useState(() => analytics.load())
  const total = totalViews(data)
  const name = (id: string) => rawCatalog.products.find((p) => p.id === id)?.name ?? id
  const cat = (id: string) => rawCatalog.categories.find((c) => c.id === id)?.name ?? id
  const days = lastDays(data, 7, new Date())
  const dayMax = Math.max(1, ...days.map((d) => d.count))
  const empty = total === 0 && Object.keys(data.searches).length === 0

  return (
    <AdminPage title="Statistika" intro="Mahsulot koʻrishlar va qidiruvlar. Maʼlumot faqat shu brauzerda yig‘iladi (server yoʻq)." actions={<>
      <button type="button" className="btn btn-glass" onClick={() => { const a = sampleAnalytics(rawCatalog, new Date()); analytics.save(a); setData(a); toast('Namuna maʼlumot yuklandi') }}>Namuna maʼlumot</button>
      <button type="button" className="btn btn-glass" disabled={empty} onClick={() => { analytics.clear(); setData(analytics.load()); toast('Statistika tozalandi') }}>Tozalash</button>
    </>}>
      {data.sample && <div className="mb-4"><Notice tone="warn" role="status">Hozir koʻrsatilayotgan raqamlar namuna: haqiqiy tashriflar emas. “Tozalash” bilan oʻchiring.</Notice></div>}
      {empty ? <Empty>Hali maʼlumot yoʻq. Doʻkonda mahsulotlarni oching yoki qidiring, yoki “Namuna maʼlumot” bosing.</Empty> : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Oxirgi 7 kun" description={`Jami koʻrishlar: ${total}`}>
            <div className="flex h-40 items-end gap-2" role="img" aria-label={`Kunlik koʻrishlar: ${days.map((d) => `${d.label} ${d.count}`).join(', ')}`}>
              {days.map((d) => (
                <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-xs font-semibold tabular-nums">{d.count}</span>
                  <span className="w-full rounded-t-lg bg-berry-600" style={{ height: `${Math.max(3, (d.count / dayMax) * 100)}%`, opacity: d.count ? 1 : 0.2 }} />
                  <span className="text-xs text-muted">{d.label}</span>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="Eng koʻp koʻrilgan mahsulotlar">{Object.keys(data.views).length ? <Bars rows={topEntries(data.views, 6).map(([k, v]) => ({ label: name(k), value: v }))} /> : <p className="text-muted">Hali koʻrish yoʻq.</p>}</Panel>
          <Panel title="Kategoriyalar boʻyicha">{Object.keys(data.categories).length ? <Bars rows={topEntries(data.categories, 8).map(([k, v]) => ({ label: cat(k), value: v }))} /> : <p className="text-muted">Hali maʼlumot yoʻq.</p>}</Panel>
          <Panel title="Mashhur qidiruvlar">{Object.keys(data.searches).length ? <Bars rows={topEntries(data.searches, 8).map(([k, v]) => ({ label: k, value: v }))} /> : <p className="text-muted">Hali qidiruv yoʻq.</p>}</Panel>
        </div>
      )}
    </AdminPage>
  )
}
