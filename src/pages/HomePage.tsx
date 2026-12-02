import { ArrowUpRight, Clock3, Copy, Gift, Leaf, PenLine, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAddToCart } from '../components/product/useAddToCart'
import { ProductGrid } from '../components/product/ProductGrid'
import { Photo } from '../components/ui/Photo'
import { Price } from '../components/ui/Price'
import { SectionHeader } from '../components/ui/SectionHeader'
import { promoCodes } from '../config/shop'
import { home } from '../config/home'
import { defaultSite } from '../config/siteDefaults'
import { discountPercent, filterProducts, isAvailable, sortProducts } from '../domain/catalog'
import { useTitle } from '../hooks/useTitle'
import { useCatalog } from '../store/CatalogProvider'
import { useSite } from '../store/SiteProvider'
import { useToast } from '../store/ToastProvider'

function BannerLink({ to, className, children }: { to: string; className: string; children: ReactNode }) {
  if (/^https?:\/\//i.test(to))
    return <a href={to} target="_blank" rel="noreferrer" className={className}>{children}</a>
  return <Link to={to.startsWith('/') ? to : '/katalog'} className={className}>{children}</Link>
}

function Hero() {
  const { products } = useCatalog()
  const { banners: all, features } = useSite().site
  const addToCart = useAddToCart()
  const [index, setIndex] = useState(0)
  const active = all.filter((b) => b.active).sort((x, y) => x.order - y.order)
  const banners = active.length > 0 ? active : defaultSite().banners
  const banner = banners[index % banners.length] ?? banners[0]!
  const featured = products.find((p) => p.id === home.featuredProductId && isAvailable(p)) ?? sortProducts(filterProducts(products, { onlyAvailable: true }), 'popular')[0]
  const hasDeals = products.some((p) => discountPercent(p) > 0)

  return (
    <section className="shell grid items-center gap-7 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
      <div key={banner.id} className="page-enter order-last text-center lg:order-first lg:text-left">
        <h1 className="mx-auto max-w-xl text-[clamp(2.6rem,10vw,5rem)] leading-[1.02] font-bold text-berry-900 lg:mx-0">{banner.title}</h1>
        {banner.subtitle && <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-muted lg:mx-0">{banner.subtitle}</p>}
        <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
          <BannerLink to={banner.buttonLink} className="btn btn-primary px-8!">{banner.buttonLabel || 'Katalogni ochish'}</BannerLink>
          {hasDeals && <Link to="/katalog?chegirma=1" className="btn btn-glass">Chegirmalarni koʻrish</Link>}
        </div>
        {banners.length > 1 && (
          <div className="mt-7 flex justify-center gap-2 lg:justify-start" role="group" aria-label="Bannerlar">
            {banners.map((b, i) => (
              <button key={b.id} type="button" aria-label={`${i + 1}-banner: ${b.title}`} aria-current={b === banner} onClick={() => setIndex(i)} className={`h-2.5 rounded-full transition-all duration-300 ${b === banner ? 'w-8 bg-berry-600' : 'w-2.5 bg-berry-300'}`} />
            ))}
          </div>
        )}
      </div>

      <div className="relative mx-auto w-full max-w-xl pb-10">
        {/* Qandolatxona vitrinasi shaklidagi arka */}
        <Photo
          key={banner.id}
          src={banner.image}
          alt={banner.title}
          priority
          sizes="(min-width: 1024px) 560px, 92vw"
          className="page-enter aspect-[1/0.92] rounded-t-[999px] rounded-b-[2.5rem] border-[6px] border-white/70 shadow-2xl shadow-berry-900/20 lg:aspect-[4/4.4]"
        />
        {featured && (
          <div className="hero-lens glass absolute right-3 bottom-0 left-3 flex items-center gap-3 rounded-[2rem] p-3 sm:right-auto sm:-left-4 sm:w-[22rem]">
            <Photo src={featured.images[0] ?? ''} alt="" sizes="80px" className="size-18 shrink-0 rounded-[1.35rem]" />
            <div className="min-w-0 flex-1">
              <Link to={`/mahsulot/${featured.slug}`} className="block truncate font-semibold hover:text-berry-600">{featured.name}</Link>
              <Price value={featured.price} old={featured.oldPrice} className="mt-0.5 text-sm" />
            </div>
            {features.cart ? (
              <button type="button" className="icon-btn bg-berry-600 text-white hover:bg-berry-700" aria-label={`${featured.name}ni savatchaga qoʻshish`} onClick={() => addToCart(featured)}>
                <Plus size={21} aria-hidden />
              </button>
            ) : (
              <Link to={`/mahsulot/${featured.slug}`} className="icon-btn bg-berry-600 text-white hover:bg-berry-700" aria-label={`${featured.name}: batafsil`}>
                <ArrowUpRight size={21} aria-hidden />
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function Categories() {
  const { categories } = useCatalog()
  return (
    <section className="shell mt-14 sm:mt-20">
      <SectionHeader title="Kategoriyalar" link={{ to: '/kategoriyalar', label: 'Hammasi' }} />
      <ul className="scroll-row gap-4 lg:mx-0! lg:grid! lg:grid-cols-8 lg:px-0!">
        {categories.map((c) => (
          <li key={c.id} className="w-24 sm:w-28 lg:w-auto">
            <Link to={`/katalog/${c.slug}`} className="group block text-center">
              <span className="glass block rounded-full p-1.5 transition-transform duration-300 group-hover:-translate-y-1">
                <Photo src={c.image} alt="" sizes="120px" className="aspect-square rounded-full" />
              </span>
              <span className="mt-2.5 block text-sm font-semibold group-hover:text-berry-600">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Deals() {
  const { products } = useCatalog()
  const toast = useToast()
  const deals = filterProducts(products, { onlyDiscounted: true, onlyAvailable: true })
    .sort((a, b) => discountPercent(b) - discountPercent(a))
    .slice(0, 4)
  const promo = useSite().site.features.cart ? promoCodes[0] : undefined
  if (deals.length === 0) return null

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast(`${code} kodi nusxalandi`, { label: 'Savatcha', to: '/savatcha' })
    } catch {
      toast(`Kodni savatchada kiriting: ${code}`)
    }
  }

  return (
    <section className="shell mt-16 sm:mt-24">
      <div className="on-berry rounded-[2.5rem] bg-linear-to-br from-berry-500 via-berry-600 to-berry-900 p-3 shadow-2xl shadow-berry-900/30 sm:p-8">
        <div className="flex flex-col gap-5 px-3 pt-4 pb-6 text-white sm:px-0 sm:pt-0 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-[2rem] sm:text-5xl">Chegirmadagi shirinliklar</h2>
            <Link to="/katalog?chegirma=1" className="mt-3 inline-block font-semibold underline underline-offset-4">Barcha chegirmalar</Link>
          </div>
          {promo && (
            <div className="flex items-center gap-3 rounded-[1.75rem] border border-white/35 bg-white/15 p-2 pl-5 backdrop-blur-xl">
              <p className="min-w-0 flex-1 text-sm">
                <span className="block font-display text-xl font-bold tracking-wide">{promo.code}</span>
                {promo.description}
              </p>
              <button type="button" className="icon-btn bg-white text-berry-700" aria-label={`${promo.code} promokodini nusxalash`} onClick={() => void copy(promo.code)}>
                <Copy size={18} aria-hidden />
              </button>
            </div>
          )}
        </div>
        <ProductGrid products={deals} />
      </div>
    </section>
  )
}

const advantages = [
  { icon: Clock3, title: 'Buyurtma kuni tayyorlanadi', text: 'Shirinliklar oldindan uzoq saqlanmaydi.' },
  { icon: Leaf, title: 'Tabiiy masalliqlar', text: 'Sariyogʻ, qaymoq, haqiqiy shokolad va mevalar.' },
  { icon: PenLine, title: 'Qoʻlda bezatiladi', text: 'Har bir tort va desert alohida bezatiladi.' },
  { icon: Gift, title: 'Sovgʻaga tayyor qadoq', text: 'Mustahkam quti va tabriknoma imkoniyati.' },
]

export function HomePage() {
  const { products } = useCatalog()
  useTitle()
  return (
    <>
      <Hero />
      <Categories />
      <section className="shell mt-12 sm:mt-20">
        <SectionHeader title="Mashhur mahsulotlar" link={{ to: '/katalog?saralash=popular', label: 'Katalog' }} />
        <ProductGrid products={sortProducts(products, 'popular').slice(0, 8)} />
      </section>
      <Deals />
      <section className="shell mt-16 sm:mt-24">
        <SectionHeader title="Yangi mahsulotlar" link={{ to: '/katalog?saralash=new', label: 'Hammasi' }} />
        <ProductGrid products={sortProducts(products, 'new').slice(0, 4)} />
      </section>
      <section className="shell mt-16 sm:mt-24">
        <SectionHeader title="Nega SHIRINLIK" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {advantages.map(({ icon: Icon, title, text }) => (
            <li key={title} className="glass flex gap-4 rounded-[2rem] p-5 lg:block lg:p-7">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-berry-600 shadow-md shadow-berry-200/70">
                <Icon size={23} aria-hidden />
              </span>
              <div className="lg:mt-5">
                <h3 className="text-lg">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
