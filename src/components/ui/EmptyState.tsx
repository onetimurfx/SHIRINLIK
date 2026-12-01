import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function EmptyState({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="glass mx-auto flex max-w-lg flex-col items-center rounded-[2.25rem] px-6 py-12 text-center">
      <span className="mb-5 grid size-16 place-items-center rounded-full bg-white text-berry-600 shadow-lg shadow-berry-200/60">
        <Icon size={28} aria-hidden />
      </span>
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 max-w-sm text-muted">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}
