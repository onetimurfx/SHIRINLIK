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

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="katalog/:slug?" element={<CatalogPage />} />
        <Route path="kategoriyalar" element={<CategoriesPage />} />
        <Route path="mahsulot/:slug" element={<ProductPage />} />
        <Route path="qidiruv" element={<SearchPage />} />
        <Route path="savatcha" element={<CartPage />} />
        <Route path="buyurtma" element={<CheckoutPage />} />
        <Route path="profil" element={<ProfilePage />} />
        <Route path="buyurtmalar" element={<OrdersPage />} />
        <Route path="buyurtmalar/:orderId" element={<OrderPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
