const FALLBACK_BASE = 'http://localhost'

/** react-router `new URL(href, base)` chaqiruvi uchun baza: origin "null" boʻlsa location.href olinadi. */
export function routerBase(loc: Pick<Location, 'origin' | 'href'>): string {
  return loc.origin !== 'null' ? loc.origin : loc.href
}

/** Sahifa manzili router uchun yaroqli URL bazasi boʻla oladimi? */
export function canResolveUrls(loc: Pick<Location, 'origin' | 'href'>): boolean {
  try {
    new URL('/', routerBase(loc))
    return true
  } catch {
    return false
  }
}

/**
 * Fayl `data:`, `blob:`, `about:srcdoc` yoki `content:` manzilidan ochilsa, `location.origin` "null"
 * va `location.href` URL bazasi boʻla olmaydi. Router shu bazadan `new URL()` yasaydi va
 * "Failed to construct 'URL': Invalid URL" xatosi bilan yiqiladi. Bunday holda router faqat
 * URL yasash uchun xavfsiz baza koʻradi; haqiqiy hash va history oʻzgarishsiz qoladi.
 */
export function routerWindow(win: Window = window): Window {
  if (canResolveUrls(win.location)) return win
  return {
    document: win.document,
    history: win.history,
    addEventListener: win.addEventListener.bind(win),
    removeEventListener: win.removeEventListener.bind(win),
    get location() {
      return {
        hash: win.location.hash,
        origin: FALLBACK_BASE,
        href: FALLBACK_BASE + '/' + win.location.hash,
        assign: (url: string) => win.location.assign(url),
      }
    },
  } as unknown as Window
}

/**
 * Brauzer manzilni tarixga yoza oladimi? `about:srcdoc` kabi manbasi "null" hujjatlarda
 * `pushState`/`replaceState` SecurityError beradi, router esa `location.assign()` bilan
 * hujjatni almashtirib yuboradi. Router ishlatadigan aynan shu chaqiruv sinab koʻriladi.
 */
export function canUseHistoryApi(win: Window = window): boolean {
  try {
    const hash = win.location.hash.slice(1)
    win.history.replaceState(win.history.state, '', '#' + (hash || '/'))
    return true
  } catch {
    return false
  }
}

/** Boshlangʻich yoʻl: `#/katalog?x=1` → `/katalog?x=1`. */
export function initialPath(win: Window = window): string {
  const hash = win.location.hash.slice(1)
  return hash.startsWith('/') ? hash : '/' + hash
}
