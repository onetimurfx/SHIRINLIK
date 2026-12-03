import { Link } from 'react-router-dom'

export function SectionHeader({ title, link, id }: { title: string; link?: { to: string; label: string }; id?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 id={id} className="text-[1.7rem] sm:text-4xl">{title}</h2>
      {link && (
        <Link to={link.to} className="shrink-0 pb-1 text-sm font-semibold text-berry-600 underline-offset-4 hover:underline">
          {link.label}
        </Link>
      )}
    </div>
  )
}
