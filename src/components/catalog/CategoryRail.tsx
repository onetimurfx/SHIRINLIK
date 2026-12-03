import { LayoutGrid } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import type { Category } from '../../domain/types'
import { Photo } from '../ui/Photo'

interface Props {
  categories: Category[]
  /** Har bir toifadagi koʻrinadigan mahsulotlar soni. */
  counts: Record<string, number>
  total: number
  activeId?: string
  /** Joriy filtrlar (`?mavjud=1`…) toifa almashganda saqlanadi. */
  query: string
}

const base = 'group relative block h-full overflow-hidden rounded-[1.6rem] shadow-lg shadow-berry-900/10 ring-2 ring-transparent transition-all duration-300 hover:-translate-y-0.5'

/** Katalog ichidagi toifalar: gorizontal suriladigan rasmli kartalar. */
export function CategoryRail({ categories, counts, total, activeId, query }: Props) {
  const nav = useRef<HTMLElement>(null)
  // Tanlangan toifa kartasi qatorda koʻrinib turishi uchun (sahifa oʻzi siljimaydi).
  useEffect(() => {
    const el = nav.current?.querySelector<HTMLElement>('[aria-current="page"]')
    const row = el?.closest<HTMLElement>('ul')
    if (!el || !row) return
    const left = el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2
    row.scrollTo?.({ left: Math.max(0, left), behavior: 'smooth' })
  }, [activeId])
  return (
    <nav ref={nav} aria-label="Toifalar" className="mt-5">
      <ul className="scroll-row gap-3 pt-1.5! lg:mx-0! lg:px-0!">
        <li className="w-[6.6rem] sm:w-32">
          <Link to={`/katalog${query}`} replace aria-current={activeId ? undefined : 'page'} className={`${base} ${activeId ? '' : 'ring-berry-600!'}`}>
            <span className="grid aspect-[4/5] place-items-center pb-12 bg-linear-to-br from-berry-500 to-berry-900 text-white">
              <LayoutGrid size={30} strokeWidth={1.6} aria-hidden />
            </span>
            <span className="glass absolute inset-x-1.5 bottom-1.5 block rounded-[1.2rem] px-2.5 py-1.5">
              <span className="block truncate text-sm font-semibold">Hammasi</span>
              <span className="block text-xs text-muted">{total} ta</span>
            </span>
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.id} className="w-[6.6rem] sm:w-32">
            <Link to={`/katalog/${c.slug}${query}`} replace aria-current={c.id === activeId ? 'page' : undefined} className={`${base} ${c.id === activeId ? 'ring-berry-600!' : ''}`}>
              <Photo src={c.image} alt="" sizes="130px" className="aspect-[4/5]" />
              <span className="glass absolute inset-x-1.5 bottom-1.5 block rounded-[1.2rem] px-2.5 py-1.5">
                <span className="block truncate text-sm font-semibold group-hover:text-berry-600">{c.name}</span>
                <span className="block text-xs text-muted">{counts[c.id] ?? 0} ta</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
