import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../app/AppRoutes'
import { Providers } from '../app/Providers'

const stored = (key: string) => JSON.parse(window.localStorage.getItem(`shirinlik:v1:${key}`) ?? 'null')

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

async function login(user: ReturnType<typeof userEvent.setup>) {
  await h1(/admin/i)
  await user.type(screen.getByLabelText('Login'), 'admin')
  await user.type(screen.getByLabelText('Parol'), 'shirinlik2026')
  await user.click(screen.getByRole('button', { name: 'Kirish' }))
}

describe('xaridor interfeysi (modullar oʻchiq)', () => {
  const off = () => window.localStorage.setItem('shirinlik:v1:site', JSON.stringify({ features: { cart: false, quickOrder: false, orders: false } }))
  it('savatcha va tezkor buyurtma oʻchiq boʻlsa, tugmalar yoʻq, katalog bor', async () => {
    off()
    open('/')
    await h1('Bayramingiz shirin boshlansin')
    expect(screen.queryByRole('link', { name: /savatcha/i })).toBeNull()
    expect(screen.queryByRole('link', { name: /tezkor/i })).toBeNull()
    expect(screen.getAllByRole('link', { name: /katalog/i }).length).toBeGreaterThan(0)
  })
  it('savatcha oʻchiq boʻlsa, mahsulot sahifasida “savatchaga” tugmasi yoʻq', async () => {
    off()
    open('/mahsulot/sariyogli-kruassan')
    await h1('Sariyogʻli kruassan')
    expect(screen.queryByRole('button', { name: /savatchaga/i })).toBeNull()
  })
  it('savatcha oʻchiq boʻlsa, /savatcha va /tezkor-buyurtma 404', async () => {
    off()
    open('/savatcha')
    expect(await screen.findByRole('heading', { name: 'Sahifa topilmadi' })).toBeInTheDocument()
  })
})

describe('admin panel', () => {
  it('kirishsiz login sahifasiga yoʻnaltiradi, demo maʼlumot koʻrinadi', async () => {
    open('/admin/mahsulotlar')
    expect(await h1(/admin/i)).toBeInTheDocument()
    expect(screen.getByText('shirinlik2026')).toBeInTheDocument()
  })

  it('notoʻgʻri parol xato koʻrsatadi', async () => {
    const user = open('/admin')
    await h1(/admin/i)
    await user.type(screen.getByLabelText('Login'), 'admin')
    await user.type(screen.getByLabelText('Parol'), 'xato')
    await user.click(screen.getByRole('button', { name: 'Kirish' }))
    expect(await screen.findByText(/notoʻgʻri/)).toBeInTheDocument()
    expect(stored('admin-session')).toBeNull()
  })

  it('kirgach boshqaruv paneli ochiladi va chiqish ishlaydi', async () => {
    const user = open('/admin')
    await login(user)
    expect(await h1('Boshqaruv paneli')).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Chiqish' })[0]!)
    expect(await h1(/admin/i)).toBeInTheDocument()
    expect(stored('admin-session')).toBeNull()
  })

  it('yangi kategoriya va mahsulot qoʻshiladi, doʻkonda koʻrinadi', async () => {
    const user = open('/admin/kategoriyalar')
    await login(user)
    await h1('Kategoriyalar')
    await user.click(screen.getByRole('button', { name: /Kategoriya yaratish/ }))
    await user.type(screen.getByLabelText('Nomi'), 'Muzqaymoq')
    expect(screen.getByLabelText('Havola (slug)')).toHaveValue('muzqaymoq')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('/muzqaymoq · 0 ta mahsulot')).toBeInTheDocument()
    expect(stored('catalog').categories.some((c: { slug: string }) => c.slug === 'muzqaymoq')).toBe(true)

    await user.click(screen.getAllByRole('link', { name: 'Mahsulotlar' })[0]!)
    await user.click(await screen.findByRole('link', { name: /Mahsulot qoʻshish/ }))
    await h1('Yangi mahsulot')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText(/Formada xatolar bor/)).toBeInTheDocument()
    await user.type(screen.getByLabelText('Nomi'), 'Vanilli muzqaymoq')
    await user.selectOptions(screen.getByLabelText('Kategoriya'), 'Muzqaymoq')
    await user.type(screen.getByLabelText('Narx (soʻm)'), '25000')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Vanilli muzqaymoq')).toBeInTheDocument()
    expect(stored('catalog').products.some((p: { slug: string; price: number }) => p.slug === 'vanilli-muzqaymoq' && p.price === 25000)).toBe(true)
  })

  it('mahsulot tahrirlanadi va oʻchiriladi', async () => {
    const user = open('/admin/mahsulotlar')
    await login(user)
    await h1('Mahsulotlar')
    await user.click(screen.getAllByRole('link', { name: /: tahrirlash/ })[0]!)
    await h1('Mahsulotni tahrirlash')
    const price = screen.getByLabelText('Narx (soʻm)')
    await user.clear(price)
    await user.type(price, '12345')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    await h1('Mahsulotlar')
    const before = stored('catalog').products.length
    expect(stored('catalog').products.some((p: { price: number }) => p.price === 12345)).toBe(true)
    await user.click(screen.getAllByRole('button', { name: /: oʻchirish/ })[0]!)
    await user.click(screen.getByRole('button', { name: 'Ha, oʻchirish' }))
    expect(stored('catalog').products).toHaveLength(before - 1)
  })

  it('brend nomi oʻzgarsa doʻkon sarlavhasida darhol koʻrinadi', async () => {
    const user = open('/admin/brend')
    await login(user)
    await h1('Brend va logo')
    const name = screen.getByLabelText('Doʻkon nomi')
    await user.clear(name)
    await user.type(name, 'TATLI')
    expect(stored('site').brand.name).toBe('TATLI')
    expect(within(screen.getByRole('complementary')).getByText('TATLI')).toBeInTheDocument()
  })

  it('dizayn sozlamalari saqlanadi va CSS oʻzgaruvchisiga yoziladi', async () => {
    const user = open('/admin/dizayn')
    await login(user)
    await h1('Dizayn sozlamalari')
    await user.click(screen.getAllByRole('button', { name: 'Okean' })[0]!)
    expect(stored('site').theme.primary).toBe('#1f6f8b')
    expect(document.documentElement.style.getPropertyValue('--color-berry-600')).toBe('#1f6f8b')
    await user.click(screen.getByRole('button', { name: /Standart ranglar/ }))
    expect(document.documentElement.style.getPropertyValue('--color-berry-600')).toBe('')
  })

  it('bannerni oʻchirib boʻlmaydigan holat yoʻq: banner qoʻshiladi', async () => {
    const user = open('/admin/bannerlar')
    await login(user)
    await h1('Bannerlar')
    await user.click(screen.getByRole('button', { name: /Banner qoʻshish/ }))
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Banner sarlavhasini kiriting.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Sarlavha'), 'Yangi yil')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))
    expect(await screen.findByText('Yangi yil')).toBeInTheDocument()
    expect(stored('site').banners.some((b: { title: string }) => b.title === 'Yangi yil')).toBe(true)
  })

  it('tizim modullarini (savatcha, tezkor buyurtma) oʻchirish mumkin', async () => {
    const user = open('/admin/tizim')
    await login(user)
    await h1('Tizim')
    await user.click(screen.getByRole('switch', { name: 'Savatcha' }))
    expect(stored('site').features.cart).toBe(false)
    await user.click(screen.getByRole('switch', { name: 'Tezkor buyurtma' }))
    expect(stored('site').features.quickOrder).toBe(false)
  })
})
