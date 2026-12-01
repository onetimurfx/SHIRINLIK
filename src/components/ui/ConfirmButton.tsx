import { useState } from 'react'

/** Qaytarib boʻlmaydigan amallar uchun ikki bosqichli tugma. */
export function ConfirmButton({ label, question, confirmLabel, onConfirm }: { label: string; question: string; confirmLabel: string; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false)
  if (!asking)
    return (
      <button type="button" className="btn btn-glass" onClick={() => setAsking(true)}>
        {label}
      </button>
    )
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={question}>
      <span className="w-full text-sm font-medium">{question}</span>
      <button
        type="button"
        className="btn btn-primary"
        autoFocus
        onClick={() => {
          setAsking(false)
          onConfirm()
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" className="btn btn-glass" onClick={() => setAsking(false)}>
        Qaytish
      </button>
    </div>
  )
}
