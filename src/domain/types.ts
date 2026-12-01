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
}

export interface Profile {
  name: string
  phone: string
  address: string
}
