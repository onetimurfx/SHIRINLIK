import { home } from './home'
import { shop } from './shop'
import type { FeatureId, Features, SiteSettings } from '../domain/types'

export const DEFAULT_THEME = { primary: '#b5144e', background: '#fff6ec', glassOpacity: 68, glassBlur: 22 } as const

/** Keyingi bosqichlarda yoqiladigan modullar. Yangi modul: shu yerga qoʻshing va `useFeature(id)` bilan tekshiring. */
export const featureList: { id: FeatureId; label: string; description: string }[] = [
  { id: 'cart', label: 'Savatcha', description: 'Pastki menyudagi “Savatcha”, mahsulotdagi “Savatchaga” tugmasi va savatcha orqali buyurtma berish.' },
  { id: 'quickOrder', label: 'Tezkor buyurtma', description: 'Pastki menyudagi “Tezkor buyurtma”: savatchasiz, doʻkondan olib ketish uchun buyurtma.' },
  { id: 'orders', label: 'Buyurtmalar tarixi', description: 'Profildagi buyurtmalar roʻyxati (buyurtma berilgan boʻlsa, savatcha yoki tezkor buyurtma yoqilganda ham koʻrinadi).' },
  { id: 'favorites', label: 'Sevimlilar', description: 'Mahsulot kartasidagi yurakcha tugmasi va profildagi sevimlilar roʻyxati.' },
]

/** `profile` doim yoqilgan: Profil sahifasi pastki menyuning doimiy boʻlimi (admin uni oʻchira olmaydi). */
export const defaultFeatures = (): Features => ({ cart: true, quickOrder: true, orders: true, profile: true, favorites: false })

export const defaultSite = (): SiteSettings => ({
  brand: {
    name: shop.name,
    tagline: 'Tortlar, pishiriqlar va qoʻlda tayyorlangan shirinliklar bir joyda.',
    logo: '',
    phone: '',
    address: shop.pickupAddress,
    workingHours: shop.workingHours,
    telegram: '',
    instagram: '',
  },
  theme: { ...DEFAULT_THEME },
  banners: [
    {
      id: 'asosiy',
      title: home.title,
      subtitle: home.subtitle,
      image: home.heroImage,
      buttonLabel: 'Katalogni ochish',
      buttonLink: '/katalog',
      active: true,
      order: 1,
    },
  ],
  discounts: [
    { id: 'namuna-makaron', name: 'Namuna: makaronlarga chegirma', percent: 15, scope: 'category', targetIds: ['makaronlar'], active: false, startsAt: '', endsAt: '' },
  ],
  productTypes: [
    { id: 'tort', name: 'Tort', unit: 'tort', attributeLabels: ['Tarkibi', 'Saqlash'], options: [{ id: 'size', name: 'Oʻlcham', choices: [{ id: '1kg', label: '1 kg', priceDelta: 0 }, { id: '1-5kg', label: '1,5 kg', priceDelta: 130000 }, { id: '2kg', label: '2 kg', priceDelta: 250000 }] }] },
    { id: 'dona', name: 'Dona mahsulot', unit: 'dona', attributeLabels: ['Vazni'], options: [] },
    { id: 'quti', name: 'Quti yoki toʻplam', unit: 'quti', attributeLabels: ['Soni', 'Tarkibi'], options: [{ id: 'count', name: 'Soni', choices: [{ id: 'kichik', label: 'Kichik quti', priceDelta: 0 }, { id: 'katta', label: 'Katta quti', priceDelta: 60000 }] }] },
    { id: 'porsiya', name: 'Porsiyali desert', unit: 'porsiya', attributeLabels: ['Vazni'], options: [] },
  ],
  features: defaultFeatures(),
})
