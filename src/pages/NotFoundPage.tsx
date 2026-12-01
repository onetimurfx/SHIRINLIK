import { CakeSlice } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/ui/EmptyState'

export function NotFoundPage() {
  return (
    <div className="shell">
      <EmptyState icon={CakeSlice} title="Sahifa topilmadi" text="Havola eskirgan yoki notoʻgʻri yozilgan boʻlishi mumkin.">
        <Link to="/" className="btn btn-primary">Bosh sahifa</Link>
        <Link to="/katalog" className="btn btn-glass">Katalog</Link>
      </EmptyState>
    </div>
  )
}
