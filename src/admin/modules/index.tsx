import { BarChart3, ClipboardList, FolderTree, Gift, LayoutDashboard, Package, Palette, Percent, Settings2, Shapes, Store, type LucideIcon } from 'lucide-react'
import type { ReactElement } from 'react'
import { BannersPage } from '../pages/BannersPage'
import { BrandPage } from '../pages/BrandPage'
import { CategoriesAdminPage } from '../pages/CategoriesAdminPage'
import { DashboardPage } from '../pages/DashboardPage'
import { DesignPage } from '../pages/DesignPage'
import { DiscountsPage } from '../pages/DiscountsPage'
import { OrdersAdminPage } from '../pages/OrdersAdminPage'
import { ProductsAdminPage } from '../pages/ProductsAdminPage'
import { StatsPage } from '../pages/StatsPage'
import { SystemPage } from '../pages/SystemPage'
import { TypesPage } from '../pages/TypesPage'

export interface AdminModule {
  id: string
  /** `/admin/` dan keyingi yoʻl; boshi sahifa uchun boʻsh. */
  path: string
  label: string
  icon: LucideIcon
  element: ReactElement
  group: 'main' | 'store' | 'system'
}

/**
 * Admin modullari roʻyxati. Yangi modul (masalan, “Buyurtmalar” yoki “Mijozlar”) qoʻshish uchun:
 * sahifa komponentini yozing va shu roʻyxatga bitta qator qoʻshing — menyu va marshrut avtomatik paydo boʻladi.
 */
export const adminModules: AdminModule[] = [
  { id: 'dashboard', path: '', label: 'Boshqaruv paneli', icon: LayoutDashboard, element: <DashboardPage />, group: 'main' },
  { id: 'products', path: 'mahsulotlar', label: 'Mahsulotlar', icon: Package, element: <ProductsAdminPage />, group: 'main' },
  { id: 'orders', path: 'buyurtmalar', label: 'Buyurtmalar', icon: ClipboardList, element: <OrdersAdminPage />, group: 'main' },
  { id: 'categories', path: 'kategoriyalar', label: 'Kategoriyalar', icon: FolderTree, element: <CategoriesAdminPage />, group: 'main' },
  { id: 'types', path: 'turlar', label: 'Mahsulot turlari', icon: Shapes, element: <TypesPage />, group: 'main' },
  { id: 'banners', path: 'bannerlar', label: 'Bannerlar', icon: Gift, element: <BannersPage />, group: 'store' },
  { id: 'discounts', path: 'chegirmalar', label: 'Chegirmalar', icon: Percent, element: <DiscountsPage />, group: 'store' },
  { id: 'brand', path: 'brend', label: 'Brend va logo', icon: Store, element: <BrandPage />, group: 'store' },
  { id: 'design', path: 'dizayn', label: 'Dizayn sozlamalari', icon: Palette, element: <DesignPage />, group: 'store' },
  { id: 'stats', path: 'statistika', label: 'Statistika', icon: BarChart3, element: <StatsPage />, group: 'system' },
  { id: 'system', path: 'tizim', label: 'Tizim', icon: Settings2, element: <SystemPage />, group: 'system' },
]
