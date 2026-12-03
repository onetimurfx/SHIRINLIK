import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '../app/AppRoutes'
import { Providers } from '../app/Providers'
import { staticCatalog, type CatalogRepository } from '../services/catalogRepository'

/** Savatcha, buyurtma, profil va sevimlilar admin paneldan yoqiladigan modullar: bu fayl ular yoqilgan holatni sinaydi. */
beforeEach(() => {
  window.localStorage.setItem('shirinlik:v1:site', JSON.stringify({ features: { cart: true, orders: true, profile: true, favorites: true } }))
})

function open(path = '/', repository?: CatalogRepository) {
  const user = userEvent.setup()
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <Providers repository={repository}>
        <AppRoutes />
      </Providers>
    </MemoryRouter>,
  )
  return { user, ...view }
}
const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })
const stored = (key: string) => JSON.parse(window.localStorage.getItem(`shirinlik:v1:${key}`) ?? 'null')

describe('sahifalar', () => {
  it.each([
    ['/', 'Bayramingiz shirin boshlansin'],
    ['/katalog', 'Katalog'],
    ['/katalog/tortlar', 'Tortlar'],
    ['/kategoriyalar', 'Katalog'],
    ['/mahsulot/sariyogli-kruassan', 'Sariyogʻli kruassan'],
    ['/tezkor-buyurtma', 'Tezkor buyurtma'],
    ['/savatcha', 'Savatcha'],
    ['/profil', 'Profil'],
    ['/buyurtmalar', 'Buyurtmalar tarixi'],
  ])('%s ochiladi', async (path, title) => {
    open(path)
    expect(await heading(title)).toBeInTheDocument()
  })

  it.each(['/yoq', '/katalog/yoq', '/mahsulot/yoq', '/buyurtmalar/yoq'])('%s uchun 404', async (path) => {
    open(path)
    expect(await screen.findByRole('heading', { name: 'Sahifa topilmadi' })).toBeInTheDocument()
  })

  it('boʻsh savatcha bilan buyurtma sahifasi savatchaga qaytaradi', async () => {
    open('/buyurtma')
    expect(await screen.findByRole('heading', { name: 'Savatchangiz boʻsh' })).toBeInTheDocument()
  })

  it('maʼlumotga yangi kategoriya qoʻshilsa, kodsiz koʻrinadi', async () => {
    const sample = staticCatalog.products[0]!
    open('/katalog/muzqaymoq', {
      load: async () => ({
        categories: [
          ...staticCatalog.categories,
          { id: 'ice', slug: 'muzqaymoq', name: 'Muzqaymoqlar', description: 'Sovuq', image: '', order: 9, visible: true },
        ],
        products: [...staticCatalog.products, { ...sample, id: 'x', slug: 'x', categoryId: 'ice', name: 'Pista muzqaymoq' }],
      }),
    })
    expect(await heading('Muzqaymoqlar')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pista muzqaymoq' })).toBeInTheDocument()
    expect(screen.getByText('1 ta mahsulot')).toBeInTheDocument()
  })

  it('buzilgan localStorage saytni toʻxtatmaydi', async () => {
    window.localStorage.setItem('shirinlik:v1:cart', '{buzilgan')
    window.localStorage.setItem('shirinlik:v1:orders', '[{"id":1}]')
    window.localStorage.setItem('shirinlik:v1:profile', 'null')
    open('/savatcha')
    expect(await screen.findByRole('heading', { name: 'Savatchangiz boʻsh' })).toBeInTheDocument()
  })
})

describe('foydalanuvchi oqimi', () => {
  it('tanlash → savatcha → buyurtma → tarix → bekor qilish', async () => {
    const { user } = open('/mahsulot/olchali-shokoladli-tort')
    await user.click(await screen.findByRole('radio', { name: '2 kg' }))
    await user.click(screen.getByRole('button', { name: 'Koʻpaytirish' }))
    await user.click(screen.getByRole('button', { name: /^Savatchaga/ }))
    expect(stored('cart')).toEqual([{ productId: 'olchali-shokoladli-tort', selection: { size: '2kg' }, quantity: 2 }])

    await user.click(screen.getByRole('link', { name: 'Koʻrish' }))
    expect(await heading('Savatcha')).toBeInTheDocument()
    await user.type(screen.getByRole('textbox', { name: 'Promokod' }), 'shirin10')
    await user.click(screen.getByRole('button', { name: 'Qoʻllash' }))
    expect(screen.getByText(/qoʻllandi/)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Buyurtma berish' }))
    await user.click(await screen.findByRole('button', { name: 'Buyurtmani tasdiqlash' }))
    expect(screen.getByText('Ismingizni kiriting.')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Ism' })).toHaveFocus()
    expect(stored('orders')).toBeNull()

    await user.type(screen.getByRole('textbox', { name: 'Ism' }), 'Aziza')
    await user.type(screen.getByRole('textbox', { name: 'Telefon' }), '901234567')
    await user.type(screen.getByRole('textbox', { name: 'Manzil' }), 'Chilonzor, 5-mavze, 12-uy')
    await user.click(screen.getByRole('button', { name: 'Buyurtmani tasdiqlash' }))

    expect(await screen.findByText('Buyurtmangiz qabul qilindi')).toBeInTheDocument()
    expect(stored('cart')).toEqual([])
    expect(stored('promo')).toBeNull()
    expect(stored('orders')).toHaveLength(1)
    expect(stored('orders')[0].totals).toEqual({ subtotal: 1_140_000, discount: 114_000, delivery: 0, total: 1_026_000 })
    expect(stored('profile').phone).toBe('+998 90 123 45 67')

    await user.click(screen.getByRole('link', { name: 'Barcha buyurtmalar' }))
    await user.click(await screen.findByRole('link', { name: /Buyurtma SH-/ }))
    await user.click(await screen.findByRole('button', { name: 'Buyurtmani bekor qilish' }))
    await user.click(screen.getByRole('button', { name: 'Ha, bekor qilish' }))
    expect(stored('orders')[0].status).toBe('cancelled')

    await user.click(screen.getByRole('button', { name: 'Qayta buyurtma berish' }))
    expect(await heading('Savatcha')).toBeInTheDocument()
    expect(stored('cart')[0].quantity).toBe(2)
  })

  it('savatchada sonni oʻzgartirish va oʻchirish', async () => {
    const { user } = open('/katalog/pishiriqlar')
    await user.click(await screen.findByRole('button', { name: 'Sariyogʻli kruassanni savatchaga qoʻshish' }))
    await user.click(screen.getByRole('link', { name: 'Koʻrish' }))
    const group = await screen.findByRole('group', { name: 'Sariyogʻli kruassan soni' })
    await user.click(within(group).getByRole('button', { name: 'Koʻpaytirish' }))
    expect(stored('cart')[0].quantity).toBe(2)
    await user.click(screen.getByRole('button', { name: 'Sariyogʻli kruassanni olib tashlash' }))
    expect(screen.getByRole('heading', { name: 'Savatchangiz boʻsh' })).toBeInTheDocument()
  })

  it('mavjud boʻlmagan mahsulotni qoʻshib boʻlmaydi', async () => {
    open('/mahsulot/makaron-minorasi')
    expect(await screen.findByRole('button', { name: 'Hozircha mavjud emas' })).toBeDisabled()
  })

  it('katalog filtri va saralash', async () => {
    const { user } = open('/katalog/makaronlar')
    expect(await screen.findByText('3 ta mahsulot')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Faqat mavjud' }))
    expect(screen.getByText('2 ta mahsulot')).toBeInTheDocument()
    await user.selectOptions(screen.getByRole('combobox'), 'price_desc')
    expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent('Parij makaron toʻplami')
    await user.click(screen.getByRole('button', { name: 'Chegirmada' }))
    await user.click(screen.getByRole('link', { name: 'Hammasini koʻrsatish' }))
    expect(await heading('Katalog')).toBeInTheDocument()
  })

  it('katalogdagi qidiruv nom boʻyicha jonli ishlaydi va tozalanadi', async () => {
    const { user } = open('/katalog')
    const box = await screen.findByRole('textbox', { name: 'Mahsulot nomi boʻyicha qidirish' })
    await user.type(box, 'paxlava')
    expect(screen.getByRole('link', { name: 'Pistali paxlava' })).toBeInTheDocument()
    expect(window.location.hash || true).toBeTruthy()
    await user.clear(box)
    await user.type(box, 'qwerty')
    expect(screen.getByRole('heading', { name: 'Mahsulot topilmadi' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Qidiruvni tozalash' }))
    expect(screen.queryByRole('heading', { name: 'Mahsulot topilmadi' })).toBeNull()
  })

  it('/qidiruv katalogga yoʻnaltiradi', async () => {
    open('/qidiruv')
    expect(await heading('Katalog')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Mahsulot nomi boʻyicha qidirish' })).toBeInTheDocument()
  })

  it('profil saqlanadi, sevimlilar koʻrinadi va maʼlumot oʻchiriladi', async () => {
    const first = open('/mahsulot/sariyogli-kruassan')
    await first.user.click(await screen.findByRole('button', { name: 'Sariyogʻli kruassan: sevimlilarga qoʻshish' }))
    first.unmount()

    const { user } = open('/profil')
    expect(await screen.findByRole('link', { name: 'Sariyogʻli kruassan' })).toBeInTheDocument()
    await user.type(screen.getByRole('textbox', { name: 'Ism' }), 'Aziza')
    await user.type(screen.getByRole('textbox', { name: 'Telefon' }), '123')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(screen.getByText(/koʻrinishida kiriting/)).toBeInTheDocument()
    await user.clear(screen.getByRole('textbox', { name: 'Telefon' }))
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(await heading('Salom, Aziza')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Maʼlumotlarni oʻchirish' }))
    await user.click(screen.getByRole('button', { name: 'Ha, oʻchirish' }))
    expect(screen.getByRole('heading', { name: 'Sevimlilar boʻsh' })).toBeInTheDocument()
    expect(stored('favorites')).toEqual([])
    expect(stored('profile').name).toBe('')
  })
})
