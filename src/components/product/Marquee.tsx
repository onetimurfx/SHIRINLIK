import { useEffect, useRef, useState } from 'react'
import type { Product } from '../../domain/types'
import { advance, clampDelta, copiesFor, isUserScroll, RESUME_AFTER_MS, wrapScroll } from '../../lib/marquee'
import { ProductCard } from './ProductCard'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props {
  products: Product[]
  /** Piksel/soniya. Har bir boʻlim oʻz tezligida va mustaqil harakatlanadi. */
  speed?: number
  /** Ekran oʻqish dasturi uchun lenta nomi. */
  label: string
  /** Rangli quti ichida: chetga chiqmaydi. */
  inset?: boolean
}

/**
 * Chapdan oʻngga oʻzi suriladigan mahsulot lentasi.
 * - Roʻyxat nusxalanadi, `scrollLeft` [davr, 2·davr) ichida qaytariladi — oxirida sakrash yoʻq.
 * - Barmoq/sichqoncha/klaviatura bilan surish yoki ushlash lentani toʻxtatadi, 2 soniyadan keyin davom etadi.
 * - Ekrandan tashqarida, yashirin tabda va “harakatni kamaytirish” rejimida avtomatik harakat yoʻq (qoʻlda surish ishlaydi).
 * Nusxalar `aria-hidden` va `inert`: ekran oʻqish dasturi va Tab ularni oʻtkazib yuboradi.
 */
export function Marquee({ products, speed = 30, label, inset = false }: Props) {
  const ref = useRef<HTMLUListElement>(null)
  const [reduced, setReduced] = useState(prefersReducedMotion)
  const count = products.length
  const loop = count >= 3 && !reduced
  const [copies, setCopies] = useState(3)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el || !loop) return
    const period = () => {
      const first = el.children[0] as HTMLElement | undefined
      const next = el.children[count] as HTMLElement | undefined
      return first && next ? next.offsetLeft - first.offsetLeft : 0
    }
    const fit = () => {
      const p = period()
      if (p > 0) setCopies((c) => (c === copiesFor(el.clientWidth, p) ? c : copiesFor(el.clientWidth, p)))
    }
    fit()
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null
    resize?.observe(el)

    let visible = true
    const seen = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? true }) : null
    seen?.observe(el)

    let hold = 0
    let raf = 0
    let last = performance.now()
    let pos = 0
    let written = -1
    const start = period()
    if (start > 0) {
      pos = start
      written = start
      el.scrollLeft = start
    }

    const tick = (now: number) => {
      const dt = clampDelta((now - last) / 1000)
      last = now
      const p = period()
      if (p > 0) {
        if (now < hold || document.hidden || !visible) {
          pos = el.scrollLeft
        } else {
          pos = advance(pos, dt, speed, p)
          written = pos
          el.scrollLeft = pos
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const press = () => { hold = Infinity }
    const release = () => { hold = performance.now() + RESUME_AFTER_MS }
    const mouseOnly = (fn: () => void) => (e: PointerEvent) => { if (e.pointerType === 'mouse') fn() }
    const enter = mouseOnly(press)
    const leave = mouseOnly(release)
    const onScroll = () => {
      const p = period()
      if (isUserScroll(el.scrollLeft, written)) {
        if (hold !== Infinity) hold = performance.now() + RESUME_AFTER_MS
        if (p > 0 && (el.scrollLeft < p || el.scrollLeft >= 2 * p)) {
          const wrapped = wrapScroll(el.scrollLeft, p)
          el.scrollLeft = wrapped
          written = wrapped
          pos = wrapped
        }
      }
    }
    el.addEventListener('pointerdown', press)
    el.addEventListener('pointerup', release)
    el.addEventListener('pointercancel', release)
    el.addEventListener('touchstart', press, { passive: true })
    el.addEventListener('touchend', release)
    el.addEventListener('touchcancel', release)
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('focusin', press)
    el.addEventListener('focusout', release)
    el.addEventListener('wheel', release, { passive: true })
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      resize?.disconnect()
      seen?.disconnect()
      el.removeEventListener('pointerdown', press)
      el.removeEventListener('pointerup', release)
      el.removeEventListener('pointercancel', release)
      el.removeEventListener('touchstart', press)
      el.removeEventListener('touchend', release)
      el.removeEventListener('touchcancel', release)
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('focusin', press)
      el.removeEventListener('focusout', release)
      el.removeEventListener('wheel', release)
      el.removeEventListener('scroll', onScroll)
    }
  }, [loop, count, speed])

  const total = loop ? copies : 1
  return (
    <ul ref={ref} className="marquee" aria-label={label} data-loop={loop ? 'true' : 'false'} data-inset={inset}>
      {Array.from({ length: total }, (_, copy) =>
        products.map((product) => (
          <li
            key={`${copy}-${product.id}`}
            className="marquee-item"
            {...(copy > 0 ? { 'aria-hidden': true, inert: true, 'data-duplicate': 'true' } : {})}
          >
            <ProductCard product={product} />
          </li>
        )),
      )}
    </ul>
  )
}
