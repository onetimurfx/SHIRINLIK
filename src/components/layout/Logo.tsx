import { Link } from 'react-router-dom'

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 py-1.5" aria-label="SHIRINLIK — bosh sahifa">
      <img src="./favicon.svg" alt="" width={30} height={30} className="rounded-[0.6rem]" />
      <span className="font-display text-[1.15rem] font-bold tracking-[0.06em] text-berry-700">SHIRINLIK</span>
    </Link>
  )
}
