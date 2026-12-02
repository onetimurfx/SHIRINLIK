import type { ReactNode } from 'react'
import { staticCatalogRepository, type CatalogRepository } from '../services/catalogRepository'
import { CartProvider } from '../store/CartProvider'
import { CatalogProvider } from '../store/CatalogProvider'
import { SiteProvider } from '../store/SiteProvider'
import { ToastProvider } from '../store/ToastProvider'
import { UserProvider } from '../store/UserProvider'

/** Router ichida ishlatiladi (toast havolalari uchun). */
export function Providers({ children, repository = staticCatalogRepository }: { children: ReactNode; repository?: CatalogRepository }) {
  return (
    <SiteProvider>
      <CatalogProvider repository={repository}>
        <UserProvider>
          <CartProvider>
            <ToastProvider>{children}</ToastProvider>
          </CartProvider>
        </UserProvider>
      </CatalogProvider>
    </SiteProvider>
  )
}
