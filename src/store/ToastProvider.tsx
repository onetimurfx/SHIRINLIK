import { Check } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { createStrictContext } from './createContext'

interface Toast {
  id: number
  message: string
  action?: { label: string; to: string }
}

type ShowToast = (message: string, action?: Toast['action']) => void

const [Provider, useToast] = createStrictContext<ShowToast>('Toast')
export { useToast }

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)
  const counter = useRef(0)

  const show = useCallback<ShowToast>((message, action) => {
    counter.current += 1
    setToast({ id: counter.current, message, action })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  return (
    <Provider value={show}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div key={toast.id} className="toast glass-strong">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-berry-600 text-white">
              <Check size={16} aria-hidden />
            </span>
            <span className="min-w-0 flex-1 text-sm font-medium">{toast.message}</span>
            {toast.action && (
              <Link className="shrink-0 text-sm font-semibold text-berry-600 underline-offset-4 hover:underline" to={toast.action.to} onClick={() => setToast(null)}>
                {toast.action.label}
              </Link>
            )}
          </div>
        )}
      </div>
    </Provider>
  )
}
