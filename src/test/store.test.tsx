import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../app/AppRoutes'
import { Providers } from '../app/Providers'
import { staticCatalog } from '../services/catalogRepository'

function open(path: string) {
  const user = userEvent.setup()
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <Providers>
        <AppRoutes />
      </Providers>
    </MemoryRouter>,
  )
  return { user, ...view }
}
const h1 = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })
const stored = (key: string) => JSON.parse(window.localStorage.getItem(`shirinlik:v1:${key}`) ?? 'null')
const put = (key: string, value: unknown) => window.localStorage.setItem(`shirinlik:v1:${key}`, JSON.stringify(value))

afterEach(() => vi.unstubAllGlobals())

describe('savatcha', () => {
  it('boʻsh savatcha chiroyli sahifa va katalogga havola koʻrsatadi', async () => {
    open('/savatcha')
    expect(await screen.findByRole('heading', { name: 'Savatchangiz boʻsh' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /katalog/i }).length).toBeGreaterThan(0)
  })
  it('ombordan ortiq qoʻshib boʻlmaydi', async () => {
    put('cart', [{ productId: 'sariyogli-kruassan', selection: {}, quantity: 500 }])
    open('/savatcha')
    const group = await screen.findByRole('group', { name: 'Sariyogʻli kruassan soni' })
    expect(within(group).getByRole('button', { name: 'Koʻpaytirish' })).toBeDisabled()
    await waitFor(() => expect(within(group).getByRole('status')).toHaveTextContent('12'))
  })
  it('qoʻshilgan mahsulot sahifa yangilanganda saqlanadi, jami hisoblanadi', async () => {
    const first = open('/katalog')
    await first.user.click(await screen.findByRole('button', { name: 'Sariyogʻli kruassanni savatchaga qoʻshish' }))
    expect(stored('cart')).toHaveLength(1)
    first.unmount()
    open('/savatcha')
    expect(await screen.findByRole('group', { name: 'Sariyogʻli kruassan soni' })).toBeInTheDocument()
    expect(screen.getAllByText(/22\s?000/).length).toBeGreaterThan(0)
  })
})

describe('tezkor buyurtma', () => {
  it('tasdiqlashdan oldin hamma maʼlumot koʻrsatiladi, soʻng muvaffaqiyat sahifasi', async () => {
    const { user } = open('/tezkor-buyurtma')
    await h1('Tezkor buyurtma')
    await user.click(screen.getByRole('button', { name: 'Sariyogʻli kruassanni tanlash' }))
    await user.click(within(screen.getByRole('group', { name: 'Sariyogʻli kruassan soni' })).getByRole('button', { name: 'Koʻpaytirish' }))
    await user.type(screen.getByRole('textbox', { name: 'Ism' }), 'Aziza')
    await user.type(screen.getByRole('textbox', { name: 'Telefon' }), '901234567')
    await user.type(screen.getByRole('textbox', { name: /Izoh/ }), 'Qutiga soling')
    await user.click(screen.getByRole('button', { name: 'Tekshirish va davom etish' }))
    await h1('Buyurtmani tekshiring')
    expect(screen.getByText('Aziza')).toBeInTheDocument()
    expect(screen.getByText('Qutiga soling')).toBeInTheDocument()
    expect(screen.getByText(/toʻlov va yetkazib berish yoʻq/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Buyurtmani tasdiqlash' }))
    expect(await screen.findByRole('heading', { name: 'Tezkor buyurtmangiz qabul qilindi' })).toBeInTheDocument()
    const order = stored('orders')[0]
    expect(order.source).toBe('quick')
    expect(order.form.method).toBe('pickup')
    expect(order.items[0].quantity).toBe(2)
    expect(stored('cart') ?? []).toEqual([])
    expect(screen.queryByText('Toʻlov')).toBeNull()
  })
  it('mahsulot va ism boʻlmasa, yuborilmaydi va xato chiqadi', async () => {
    const { user } = open('/tezkor-buyurtma')
    await h1('Tezkor buyurtma')
    await user.click(screen.getByRole('button', { name: 'Tekshirish va davom etish' }))
    expect(await screen.findByText('Kamida bitta mahsulot tanlang.')).toBeInTheDocument()
    expect(screen.getByText('Ismingizni kiriting.')).toBeInTheDocument()
    expect(stored('orders')).toBeNull()
  })
  it('modul oʻchirilsa, sahifa va tab yoʻq', async () => {
    put('site', { features: { quickOrder: false } })
    open('/tezkor-buyurtma')
    expect(await screen.findByRole('heading', { name: 'Sahifa topilmadi' })).toBeInTheDocument()
  })
})

describe('bosh sahifa lentalari', () => {
  const section = (name: string) => screen.getByRole('heading', { level: 2, name }).closest('section')!
  it('4 ta boʻlim + chegirmadagilar; sotuv boʻlmasa “Eng koʻp sotilganlar” yoʻq', async () => {
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    for (const name of ['Chegirmadagilar', 'Mashhur mahsulotlar', 'Eng arzonlari', 'Yangi mahsulotlar'])
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Eng koʻp sotilganlar' })).toBeNull()
  })
  it('“Hammasi” havolalari toʻgʻri katalog saralashiga olib boradi', async () => {
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    expect(within(section('Mashhur mahsulotlar')).getByRole('link', { name: 'Hammasi' })).toHaveAttribute('href', '/katalog?saralash=popular')
    expect(within(section('Eng arzonlari')).getByRole('link', { name: 'Hammasi' })).toHaveAttribute('href', '/katalog?saralash=price_asc')
    expect(within(section('Yangi mahsulotlar')).getByRole('link', { name: 'Hammasi' })).toHaveAttribute('href', '/katalog?saralash=new')
  })
  it('lenta: nusxalar yashirin, mustaqil ro‘yxatlar; karta mahsulot sahifasini ochadi', async () => {
    const { user } = open('/')
    await h1('Bayramingiz shirin boshlansin')
    const list = screen.getByRole('list', { name: 'Eng arzonlari' })
    expect(list).toHaveAttribute('data-loop', 'true')
    const dupes = list.querySelectorAll('[data-duplicate="true"]')
    expect(dupes.length).toBeGreaterThan(0)
    dupes.forEach((d) => expect(d).toHaveAttribute('aria-hidden', 'true'))
    expect(screen.getAllByRole('list').filter((l) => l.classList.contains('marquee')).length).toBeGreaterThanOrEqual(4)
    const cheapest = staticCatalog.products.filter((p) => p.availability !== 'out_of_stock').sort((a, b) => a.price - b.price)[0]!
    await user.click(within(list).getAllByRole('link', { name: cheapest.name })[0]!)
    expect(await h1(cheapest.name)).toBeInTheDocument()
  })
  it('“harakatni kamaytirish” yoqilsa, avtomatik lenta oʻchadi', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false, onchange: null }))
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    const list = screen.getByRole('list', { name: 'Eng arzonlari' })
    expect(list).toHaveAttribute('data-loop', 'false')
    expect(list.querySelectorAll('[data-duplicate]')).toHaveLength(0)
  })
  it('sotuv maʼlumoti boʻlsa (admindagi “sold”), “Eng koʻp sotilganlar” paydo boʻladi', async () => {
    put('catalog', { categories: staticCatalog.categories, products: staticCatalog.products.map((p) => (p.id === 'pistali-paxlava' ? { ...p, sold: 40 } : p)) })
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    const sec = screen.getByRole('heading', { level: 2, name: 'Eng koʻp sotilganlar' }).closest('section')!
    expect(within(sec).getAllByRole('link', { name: 'Pistali paxlava' })[0]).toBeInTheDocument()
  })
  it('admin qoʻshgan mahsulot katalogda va “Yangi”, “Eng arzonlari” lentalarida koʻrinadi', async () => {
    const extra = { ...staticCatalog.products[0]!, id: 'test-yangi', slug: 'test-yangi', name: 'Sinov shirinligi', price: 1000, oldPrice: undefined, stock: 5, createdAt: '2099-01-01T00:00:00.000Z', tags: ['yangi'], popularity: 100 }
    put('catalog', { categories: staticCatalog.categories, products: [...staticCatalog.products, extra] })
    const { user } = open('/')
    await h1('Bayramingiz shirin boshlansin')
    for (const name of ['Yangi mahsulotlar', 'Eng arzonlari'])
      expect(within(section(name)).getAllByRole('link', { name: 'Sinov shirinligi' })[0]).toBeInTheDocument()
    await user.click(screen.getAllByRole('link', { name: 'Katalog' })[0]!)
    await user.type(await screen.findByRole('textbox', { name: 'Mahsulot nomi boʻyicha qidirish' }), 'sinov')
    expect(screen.getByRole('link', { name: 'Sinov shirinligi' })).toBeInTheDocument()
  })
})

describe('admin: buyurtmalar', () => {
  const seed = (source?: 'quick') => put('orders', [{
    id: 'SH-TEST1', createdAt: '2026-12-02T08:00:00.000Z', status: 'new', promoCode: null, ...(source ? { source } : {}),
    totals: { subtotal: 44000, discount: 0, delivery: 0, total: 44000 },
    form: { name: 'Aziza', phone: '+998 90 123 45 67', method: 'pickup', address: '', date: '2026-12-05', slot: 'x', payment: 'cash', comment: '' },
    items: [{ productId: 'sariyogli-kruassan', slug: 'sariyogli-kruassan', name: 'Sariyogʻli kruassan', image: '', selection: {}, optionsLabel: '', unitPrice: 22000, quantity: 2 }],
  }])
  async function enter(user: ReturnType<typeof userEvent.setup>) {
    await h1(/admin/i)
    await user.type(screen.getByLabelText('Login'), 'admin')
    await user.type(screen.getByLabelText('Parol'), 'shirinlik2026')
    await user.click(screen.getByRole('button', { name: 'Kirish' }))
  }
  it('buyurtma yoʻq boʻlsa, boʻsh holat va demo izohi koʻrinadi', async () => {
    const { user } = open('/admin/buyurtmalar')
    await enter(user)
    await h1('Buyurtmalar')
    expect(screen.getByText(/Hali buyurtma yoʻq/)).toBeInTheDocument()
    expect(screen.getByText(/LocalStorage/)).toBeInTheDocument()
  })
  it('admin holatni oʻzgartiradi, mijoz sahifasida yangilanadi; tezkor buyurtmada “Yoʻlda” yoʻq', async () => {
    seed('quick')
    const { user, unmount } = open('/admin/buyurtmalar')
    await enter(user)
    await h1('Buyurtmalar')
    const select = await screen.findByRole('combobox', { name: 'SH-TEST1: holati' })
    expect(within(select).queryByRole('option', { name: 'Yoʻlda' })).toBeNull()
    await user.selectOptions(select, 'preparing')
    expect(stored('orders')[0].status).toBe('preparing')
    await user.click(screen.getByRole('button', { name: /Yakunlangan/ }))
    expect(screen.getByText('Bu holatda buyurtma yoʻq.')).toBeInTheDocument()
    unmount()
    open('/buyurtmalar/SH-TEST1')
    expect(await screen.findByText('Tayyorlanmoqda')).toBeInTheDocument()
  })
})
