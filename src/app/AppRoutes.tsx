import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from '../components/layout/Layout'
import { CartPage } from '../pages/CartPage'
import { CatalogPage } from '../pages/CatalogPage'
import { CategoriesPage } from '../pages/CategoriesPage'
import { CheckoutPage } from '../pages/CheckoutPage'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { OrderPage } from '../pages/OrderPage'
import { OrdersPage } from '../pages/OrdersPage'
import { ProductPage } from '../pages/ProductPage'
import { ProfilePage } from '../pages/ProfilePage'
import { SearchPage } from '../pages/SearchPage'
import { useFeature } from '../store/SiteProvider'

// Admin panel alohida boʻlak sifatida yuklanadi: xaridor sayti yengil qoladi.
const AdminApp = lazy(() => import('../admin/AdminApp'))

export function AppRoutes() {
  const cart = useFeature('cart')
  const orders = useFeature('orders')
  const profile = useFeature('profile')
  return (
    <Routes>
      <Route
        path="admin/*"
        element={
          <Suspense fallback={<div className="grid min-h-dvh place-items-center" role="status">Admin panel yuklanmoqda…</div>}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="katalog/:slug?" element={<CatalogPage />} />
        <Route path="kategoriyalar" element={<CategoriesPage />} />
        <Route path="mahsulot/:slug" element={<ProductPage />} />
        <Route path="qidiruv" element={<SearchPage />} />
        {cart && <Route path="savatcha" element={<CartPage />} />}
        {cart && <Route path="buyurtma" element={<CheckoutPage />} />}
        {profile && <Route path="profil" element={<ProfilePage />} />}
        {(orders || cart) && <Route path="buyurtmalar" element={<OrdersPage />} />}
        {(orders || cart) && <Route path="buyurtmalar/:orderId" element={<OrderPage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
