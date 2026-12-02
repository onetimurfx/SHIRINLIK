import { Link } from 'react-router-dom'
import { useSite } from '../../store/SiteProvider'

export function Logo() {
  const { brand } = useSite().site
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2 py-1.5" aria-label={`${brand.name} — bosh sahifa`}>
      <img src={brand.logo || './favicon.svg'} alt="" width={30} height={30} className="size-[30px] shrink-0 rounded-[0.6rem] object-contain" />
      <span className="truncate font-display text-[1.15rem] font-bold tracking-[0.06em] text-berry-700">{brand.name}</span>
    </Link>
  )
}
