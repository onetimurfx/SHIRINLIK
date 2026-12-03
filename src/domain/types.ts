export interface Category {
  id: string
  slug: string
  name: string
  description: string
  image: string
  order: number
  visible: boolean
}

export type Availability = 'in_stock' | 'preorder' | 'out_of_stock'

export interface OptionChoice {
  id: string
  label: string
  /** Asosiy narxga qoʻshiladigan summa, soʻmda. */
  priceDelta: number
}

/** Mahsulot varianti (oʻlcham, soni, taʼm va hokazo). Birinchi tanlov — standart. */
export interface ProductOption {
  id: string
  name: string
  choices: OptionChoice[]
}

export interface Product {
  id: string
  slug: string
  categoryId: string
  /** Mahsulot turi (ixtiyoriy), `SiteSettings.productTypes` dagi id. */
  typeId?: string
  name: string
  price: number
  oldPrice?: number
  unit: string
  shortDescription: string
  description: string
  images: string[]
  availability: Availability
  /** Tayyorlash uchun kerak boʻladigan kunlar. */
  leadDays: number
  popularity: number
  /** Omborda qolgan miqdor. Berilmasa — cheklov yoʻq (buyurtma bilan tayyorlanadi). */
  stock?: number
  /** Haqiqiy sotuv soni (admin kiritadi). Berilmasa, sotuv statistikasi yoʻq deb hisoblanadi. */
  sold?: number
  createdAt: string
  tags: string[]
  options: ProductOption[]
  attributes: { label: string; value: string }[]
}

export interface Catalog {
  categories: Category[]
  products: Product[]
}

/** Tanlangan variantlar: { optionId: choiceId } */
export type Selection = Record<string, string>

export interface CartLine {
  productId: string
  selection: Selection
  quantity: number
}

export type DeliveryMethod = 'delivery' | 'pickup'
export type PaymentMethod = 'cash' | 'card_on_delivery'

export interface CheckoutForm {
  name: string
  phone: string
  method: DeliveryMethod
  address: string
  date: string
  slot: string
  payment: PaymentMethod
  comment: string
}

export type OrderStatus = 'new' | 'preparing' | 'delivering' | 'completed' | 'cancelled'

/** Buyurtma paytidagi narx va nomlar saqlanadi: katalog oʻzgarsa ham tarix oʻzgarmaydi. */
export interface OrderItem {
  productId: string
  slug: string
  name: string
  image: string
  selection: Selection
  optionsLabel: string
  unitPrice: number
  quantity: number
}

export interface Totals {
  subtotal: number
  discount: number
  delivery: number
  total: number
}

export interface Order {
  id: string
  createdAt: string
  status: OrderStatus
  items: OrderItem[]
  totals: Totals
  promoCode: string | null
  form: CheckoutForm
  /** `quick` — Tezkor buyurtma (savatchasiz, doʻkondan olib ketish). Boʻlmasa — savatcha orqali. */
  source?: 'cart' | 'quick'
}

export interface Profile {
  name: string
  phone: string
  address: string
}

/** Mahsulot turi shabloni: yangi mahsulot shu shablondan toʻldiriladi. */
export interface ProductType {
  id: string
  name: string
  unit: string
  attributeLabels: string[]
  options: ProductOption[]
}

export interface Banner {
  id: string
  title: string
  subtitle: string
  image: string
  buttonLabel: string
  /** Ichki yoʻl, masalan `/katalog` yoki `/katalog/tortlar`. */
  buttonLink: string
  active: boolean
  order: number
}

export type DiscountScope = 'all' | 'category' | 'product'

export interface Discount {
  id: string
  name: string
  percent: number
  scope: DiscountScope
  targetIds: string[]
  active: boolean
  /** YYYY-MM-DD; boʻsh qiymat — cheklov yoʻq. */
  startsAt: string
  endsAt: string
}

export interface Brand {
  name: string
  tagline: string
  /** Rasm manzili yoki data URL; boʻsh boʻlsa standart belgi. */
  logo: string
  phone: string
  address: string
  workingHours: string
  telegram: string
  instagram: string
}

export interface Theme {
  primary: string
  background: string
  /** Liquid Glass shaffofligi, 20–100 (%). */
  glassOpacity: number
  /** Liquid Glass xiraligi, px. */
  glassBlur: number
}

export type FeatureId = 'cart' | 'quickOrder' | 'orders' | 'profile' | 'favorites'
export type Features = Record<FeatureId, boolean>

export interface SiteSettings {
  brand: Brand
  theme: Theme
  banners: Banner[]
  discounts: Discount[]
  productTypes: ProductType[]
  features: Features
}
