import { describe, expect, it } from 'vitest'
import { canResolveUrls, canUseHistoryApi, initialPath, routerWindow } from '../app/routerWindow'

const loc = (origin: string, href: string) => ({ origin, href })

describe('routerWindow', () => {
  it.each([
    ['http', loc('https://user.github.io', 'https://user.github.io/SHIRINLIK/#/'), true],
    ['file', loc('file://', 'file:///sdcard/Download/SHIRINLIK-demo.html#/katalog'), true],
    ['data', loc('null', 'data:text/html;base64,PCFkb2N0eXBl'), false],
    ['about:srcdoc', loc('null', 'about:srcdoc'), false],
    ['blob', loc('null', 'blob:null/6f1c2d'), false],
  ])('%s manzili: URL bazasi yaroqlimi', (_, l, ok) => {
    expect(canResolveUrls(l)).toBe(ok)
  })

  it('yaroqli manzilda oynani oʻzgartirmaydi', () => {
    expect(routerWindow(window)).toBe(window)
  })

  it('yaroqsiz manzilda xavfsiz baza beradi, hashni saqlaydi', () => {
    const fake = {
      location: { origin: 'null', href: 'about:srcdoc', hash: '#/savatcha', assign: () => {} },
      document, history: window.history,
      addEventListener: () => {}, removeEventListener: () => {},
    } as unknown as Window
    const safe = routerWindow(fake)
    expect(safe).not.toBe(fake)
    expect(safe.location.hash).toBe('#/savatcha')
    expect(() => new URL('/katalog', safe.location.origin)).not.toThrow()
    expect(canResolveUrls(safe.location)).toBe(true)
  })

  it('tarix API taqiqlangan boʻlsa, xotiradagi routerga oʻtadi', () => {
    const blocked = {
      location: { hash: '#/katalog' },
      history: { state: null, replaceState: () => { throw new DOMException('x', 'SecurityError') } },
    } as unknown as Window
    expect(canUseHistoryApi(blocked)).toBe(false)
    expect(canUseHistoryApi(window)).toBe(true)
    expect(initialPath(blocked)).toBe('/katalog')
    expect(initialPath({ location: { hash: '' } } as unknown as Window)).toBe('/')
  })
})
