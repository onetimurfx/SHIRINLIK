import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../app/AppRoutes'
import { Providers } from '../app/Providers'
import categories from '../data/categories.json'
import products from '../data/products.json'

function open(path: string) {
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={[path]}>
      <Providers>
        <AppRoutes />
      </Providers>
    </MemoryRouter>,
  )
  return user
}
const h1 = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })
const enable = (features: Record<string, boolean>) =>
  window.localStorage.setItem('shirinlik:v1:site', JSON.stringify({ features }))
const stored = (key: string) => JSON.parse(window.localStorage.getItem(`shirinlik:v1:${key}`) ?? 'null')

describe('pastki menyu', () => {
  it('aynan 5 ta boʻlim: Bosh, Katalog, Tezkor, Savatcha, Profil', async () => {
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    const tabs = within(screen.getByRole('navigation', { name: 'Pastki menyu' })).getAllByRole('link')
    expect(tabs.map((a) => a.textContent)).toEqual(['Bosh', 'Katalog', 'Tezkor', 'Savatcha', 'Profil'])
    expect(tabs.map((a) => a.getAttribute('href'))).toEqual(['/', '/katalog', '/tezkor-buyurtma', '/savatcha', '/profil'])
  })
  it('“Toifalar” menyusi yoʻq, yuqori menyuda ham yoʻq', async () => {
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    expect(within(screen.getByRole('navigation', { name: 'Pastki menyu' })).queryByText('Toifalar')).toBeNull()
    expect(within(screen.getByRole('navigation', { name: 'Asosiy menyu' })).queryByText(/kategoriya|toifa/i)).toBeNull()
  })
})

describe('katalog va toifalar', () => {
  it('hamma mahsulot koʻrinadi va toifa kartalari bor', async () => {
    open('/katalog')
    await h1('Katalog')
    expect(await screen.findByText(`${products.length} ta mahsulot`)).toBeInTheDocument()
    const rail = screen.getByRole('navigation', { name: 'Toifalar' })
    expect(within(rail).getAllByRole('link')).toHaveLength(categories.length + 1)
  })
  it('toifani bosganda faqat shu toifa mahsulotlari chiqadi, “Hammasi” qaytaradi', async () => {
    const user = open('/katalog')
    await h1('Katalog')
    const cat = categories[0]!
    const expected = products.filter((p) => p.categoryId === cat.id).length
    await user.click(within(screen.getByRole('navigation', { name: 'Toifalar' })).getByRole('link', { name: new RegExp(cat.name) }))
    expect(await h1(cat.name)).toBeInTheDocument()
    expect(await screen.findByText(`${expected} ta mahsulot`)).toBeInTheDocument()
    await user.click(within(screen.getByRole('navigation', { name: 'Toifalar' })).getByRole('link', { name: /Hammasi/ }))
    expect(await screen.findByText(`${products.length} ta mahsulot`)).toBeInTheDocument()
  })
  it('saralash toifa ichida ishlaydi (arzonroq birinchi)', async () => {
    const user = open('/katalog/tortlar')
    await h1('Tortlar')
    await user.selectOptions(screen.getByLabelText('Saralash'), 'price_asc')
    const inCat = products.filter((p) => p.categoryId === 'tortlar').sort((x, y) => x.price - y.price)
    const cards = await screen.findAllByRole('link', { name: new RegExp(inCat[0]!.name) })
    expect(cards.length).toBeGreaterThan(0)
    const first = document.querySelector('.product-grid li')
    expect(first?.textContent).toContain(inCat[0]!.name)
  })
  it('eski /kategoriyalar havolasi katalogga olib boradi', async () => {
    open('/kategoriyalar')
    expect(await h1('Katalog')).toBeInTheDocument()
  })
  it('admin yangi toifa qoʻshsa, katalog kartalarida paydo boʻladi', async () => {
    window.localStorage.setItem('shirinlik:v1:catalog', JSON.stringify({ categories: [...categories, { id: 'ice', slug: 'muzqaymoq', name: 'Muzqaymoq', description: '', image: '', order: 99, visible: true }], products }))
    open('/katalog')
    await h1('Katalog')
    expect(within(screen.getByRole('navigation', { name: 'Toifalar' })).getByRole('link', { name: /Muzqaymoq/ })).toBeInTheDocument()
  })
})

describe('profil', () => {
  it('Profil standart holatda ochiladi va maʼlumot saqlanadi', async () => {
    const user = open('/profil')
    await h1('Profil')
    await user.type(screen.getByLabelText('Ism'), 'Timur')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(stored('profile').name).toBe('Timur')
    expect(await h1('Salom, Timur')).toBeInTheDocument()
  })
  it('notoʻgʻri telefon xato beradi', async () => {
    const user = open('/profil')
    await h1('Profil')
    await user.type(screen.getByLabelText('Telefon'), '123')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText(/Telefon raqamini/)).toBeInTheDocument()
  })
  it('“Admin panel” tugmasi /admin ga olib boradi', async () => {
    const user = open('/profil')
    await h1('Profil')
    const link = screen.getByRole('link', { name: /Admin panel/ })
    expect(link).toHaveAttribute('href', '/admin')
    await user.click(link)
    expect(await screen.findByLabelText('Login')).toBeInTheDocument()
  })
  it('standart holatda sevimlilar yashirin: profilda ham, kartada ham', async () => {
    open('/profil')
    await h1('Profil')
    expect(screen.queryByRole('heading', { name: 'Sevimlilar' })).toBeNull()
  })
  it('standart holatda mahsulot sahifasida yurakcha yoʻq', async () => {
    open('/mahsulot/sariyogli-kruassan')
    await h1('Sariyogʻli kruassan')
    expect(screen.queryByRole('button', { name: /sevimli/i })).toBeNull()
  })
  it('sevimlilar yoqilsa, yurakcha va profildagi roʻyxat paydo boʻladi', async () => {
    enable({ favorites: true })
    const user = open('/mahsulot/sariyogli-kruassan')
    await h1('Sariyogʻli kruassan')
    await user.click(screen.getAllByRole('button', { name: /sevimli/i })[0]!)
    expect(stored('favorites')).toContain('sariyogli-kruassan')
  })
  it('sevimlilar yoqilsa, profilda “Sevimlilar” boʻlimi bor', async () => {
    enable({ favorites: true })
    open('/profil')
    await h1('Profil')
    expect(screen.getByRole('heading', { name: 'Sevimlilar' })).toBeInTheDocument()
  })
})

describe('savatcha va tezkor buyurtma tabi', () => {
  it('savatcha tabi /savatcha ga olib boradi', async () => {
    enable({ cart: true, orders: true })
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    const tabs = within(screen.getByRole('navigation', { name: 'Pastki menyu' })).getAllByRole('link')
    expect(tabs.map((a) => a.textContent)).toEqual(['Bosh', 'Katalog', 'Tezkor', 'Savatcha', 'Profil'])
    expect(tabs.some((a) => a.getAttribute('href') === '/savatcha')).toBe(true)
  })
  it('savatcha sahifasida ham pastki menyu 5 ta', async () => {
    enable({ cart: true })
    open('/savatcha')
    await h1(/Savatch/)
    expect(within(screen.getByRole('navigation', { name: 'Pastki menyu' })).getAllByRole('link')).toHaveLength(5)
  })
  it('savatcha oʻchirilsa, tab ham yoʻqoladi (4 ta qoladi)', async () => {
    enable({ cart: false })
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    const tabs = within(screen.getByRole('navigation', { name: 'Pastki menyu' })).getAllByRole('link')
    expect(tabs.map((a) => a.textContent)).toEqual(['Bosh', 'Katalog', 'Tezkor', 'Profil'])
    expect(screen.queryByRole('link', { name: /^Savatcha/ })).toBeNull()
  })
  it('savatchadagi mahsulot soni tabdagi belgida koʻrinadi', async () => {
    enable({ cart: true })
    window.localStorage.setItem('shirinlik:v1:cart', JSON.stringify([{ productId: 'sariyogli-kruassan', quantity: 2, selection: {} }]))
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    expect(await screen.findAllByRole('link', { name: /Savatcha, 2 ta mahsulot|Savatcha\s*2/ })).not.toHaveLength(0)
  })
})

describe('matnlar amaldagi funksiyalarga mos', () => {
  it('bosh sahifada yetkazib berish haqida vaʼdasi yoʻq', async () => {
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    expect(document.body.textContent).not.toMatch(/yetkaz|eshigingizgacha/i)
  })
})
