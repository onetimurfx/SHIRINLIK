import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { adminSession } from '../services/adminSession'
import { AdminLayout } from './AdminLayout'
import { LoginPage } from './pages/LoginPage'
import { adminModules } from './modules'

function RequireAdmin() {
  const { pathname } = useLocation()
  return adminSession.isActive() ? <AdminLayout /> : <Navigate to="/admin/kirish" replace state={{ from: pathname }} />
}

export default function AdminApp() {
  return (
    <Routes>
      <Route path="kirish" element={<LoginPage />} />
      <Route element={<RequireAdmin />}>
        {adminModules.map((m) => (m.path === '' ? <Route key={m.id} index element={m.element} /> : <Route key={m.id} path={`${m.path}/*`} element={m.element} />))}
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  )
}
