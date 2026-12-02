import { LockKeyhole } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Field } from '../../components/ui/Field'
import { adminDemo } from '../../config/admin'
import { adminSession } from '../../services/adminSession'
import { useSite } from '../../store/SiteProvider'
import { Notice } from '../components/ui'

export function LoginPage() {
  const navigate = useNavigate()
  const { state } = useLocation() as { state: { from?: unknown } | null }
  const from = typeof state?.from === 'string' && state.from.startsWith('/admin') && !state.from.startsWith('/admin/kirish') ? state.from : '/admin'
  const { brand } = useSite().site
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (adminSession.isActive()) return <Navigate to={from} replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (adminSession.login(username, password)) navigate(from, { replace: true })
    else setError('Login yoki parol notoʻgʻri. Demo maʼlumotlar pastda koʻrsatilgan.')
  }

  return (
    <div className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="backdrop" aria-hidden />
      <form onSubmit={submit} className="card page-enter w-full max-w-md space-y-5 p-6 sm:p-8" noValidate>
        <div className="text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-berry-600 shadow-md shadow-berry-200/60"><LockKeyhole aria-hidden /></span>
          <h1 className="mt-4 text-3xl text-berry-900">{brand.name} admin</h1>
          <p className="mt-1 text-muted">Boshqaruv paneliga kirish</p>
        </div>
        <Field label="Login" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => { setUsername(e.target.value); setError('') }} />
        <Field label="Parol" type="password" autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError('') }} error={error} />
        <button type="submit" className="btn btn-primary w-full">Kirish</button>
        <Notice>
          <p><strong>Demo kirish:</strong> login <code className="font-mono">{adminDemo.username}</code>, parol <code className="font-mono">{adminDemo.password}</code>.</p>
          <p className="mt-1 text-muted">Bu haqiqiy himoya emas: faqat namoyish uchun. Maʼlumotlar shu brauzerning LocalStorage’ida saqlanadi.</p>
        </Notice>
        <p className="text-center text-sm"><Link to="/" className="font-semibold text-berry-700 underline-offset-4 hover:underline">Doʻkonga qaytish</Link></p>
      </form>
    </div>
  )
}
