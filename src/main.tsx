import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, MemoryRouter } from 'react-router-dom'
import { AppRoutes } from './app/AppRoutes'
import { canUseHistoryApi, initialPath, routerWindow } from './app/routerWindow'
import { Providers } from './app/Providers'
import './styles/index.css'

// HashRouter: GitHub Pages’da sahifani yangilaganda 404 boʻlmaydi.
// routerWindow: fayl data:/blob:/about:srcdoc/content: manzildan ochilganda ham URL xatosi chiqmaydi.
// Brauzer tarix API’sini taqiqlasa (about:srcdoc), router xotirada ishlaydi: sahifalar almashadi, saytni oʻchirmaydi.
const app = (
  <Providers>
    <AppRoutes />
  </Providers>
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {canUseHistoryApi() ? (
      <HashRouter window={routerWindow()}>{app}</HashRouter>
    ) : (
      <MemoryRouter initialEntries={[initialPath()]}>{app}</MemoryRouter>
    )}
  </StrictMode>,
)
