import { ChevronRight, ClipboardList, Heart, ShieldCheck } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ProductGrid } from '../components/product/ProductGrid'
import { ConfirmButton } from '../components/ui/ConfirmButton'
import { EmptyState } from '../components/ui/EmptyState'
import { Field } from '../components/ui/Field'
import { SectionHeader } from '../components/ui/SectionHeader'
import { normalizePhone } from '../domain/checkout'
import { useTitle } from '../hooks/useTitle'
import { useCart } from '../store/CartProvider'
import { useCatalog } from '../store/CatalogProvider'
import { useToast } from '../store/ToastProvider'
import { useSite } from '../store/SiteProvider'
import { useUser } from '../store/UserProvider'

export function ProfilePage() {
  const { profile, saveProfile, favorites, orders, clearAll } = useUser()
  const { clear } = useCart()
  const { products } = useCatalog()
  const toast = useToast()
  const { features } = useSite().site
  const showOrders = features.orders || features.cart
  const [draft, setDraft] = useState(profile)
  const [phoneError, setPhoneError] = useState('')
  useTitle('Profil')
  useEffect(() => setDraft(profile), [profile])

  const liked = favorites.flatMap((id) => products.find((p) => p.id === id) ?? [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const phone = draft.phone.trim() ? normalizePhone(draft.phone) : ''
    if (phone === null) return setPhoneError('Telefon raqamini +998 90 123 45 67 koʻrinishida kiriting.')
    const next = { name: draft.name.trim(), phone, address: draft.address.trim() }
    saveProfile(next)
    setDraft(next)
    toast('Profil saqlandi')
  }

  return (
    <div className="shell">
      <h1 className="mb-6 text-4xl text-berry-900 sm:text-6xl">{profile.name ? `Salom, ${profile.name}` : 'Profil'}</h1>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <form onSubmit={submit} noValidate className="card space-y-4 p-5 sm:p-7">
          <h2 className="text-2xl">Maʼlumotlarim</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ism" autoComplete="name" maxLength={60} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            <Field label="Telefon" type="tel" autoComplete="tel" placeholder="+998 90 123 45 67" maxLength={22} value={draft.phone} error={phoneError} onChange={(e) => { setDraft({ ...draft, phone: e.target.value }); setPhoneError('') }} />
          </div>
          <Field label="Manzil" autoComplete="street-address" placeholder="Tuman, koʻcha, uy, xonadon" maxLength={200} value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
          <button type="submit" className="btn btn-primary">Saqlash</button>
        </form>
        <div className="space-y-4">
          {showOrders && (
            <Link to="/buyurtmalar" className="glass flex items-center gap-4 rounded-[2rem] p-5">
              <span className="grid size-12 place-items-center rounded-2xl bg-white text-berry-600"><ClipboardList aria-hidden /></span>
              <span className="flex-1">
                <span className="block font-semibold">Buyurtmalar tarixi</span>
                <span className="text-sm text-muted">{orders.length} ta buyurtma</span>
              </span>
              <ChevronRight aria-hidden className="text-muted" />
            </Link>
          )}
          <Link to="/admin" className="glass flex items-center gap-4 rounded-[2rem] p-5">
            <span className="grid size-12 place-items-center rounded-2xl bg-white text-berry-600"><ShieldCheck aria-hidden /></span>
            <span className="flex-1">
              <span className="block font-semibold">Admin panel</span>
              <span className="text-sm text-muted">Demo: boshqaruv paneliga kirish</span>
            </span>
            <ChevronRight aria-hidden className="text-muted" />
          </Link>
          <div className="glass rounded-[2rem] p-5">
            <p className="mb-3 text-sm text-muted">Maʼlumotlar faqat shu brauzerda saqlanadi.</p>
            <ConfirmButton
              label="Maʼlumotlarni oʻchirish"
              question={showOrders ? 'Profil, savatcha, sevimlilar va buyurtmalar oʻchirilsinmi?' : 'Profil va sevimlilar oʻchirilsinmi?'}
              confirmLabel="Ha, oʻchirish"
              onConfirm={() => { clearAll(); clear(); toast('Maʼlumotlar oʻchirildi') }}
            />
          </div>
        </div>
      </div>
      {features.favorites && (
        <section className="mt-12">
          <SectionHeader title="Sevimlilar" />
          {liked.length > 0 ? (
            <ProductGrid products={liked} />
          ) : (
            <EmptyState icon={Heart} title="Sevimlilar boʻsh" text="Mahsulotdagi yurakchani bosing, u shu yerda saqlanadi.">
              <Link to="/katalog" className="btn btn-primary">Katalogni ochish</Link>
            </EmptyState>
          )}
        </section>
      )}
    </div>
  )
}
