import type { Catalog, Product } from './types'
import { visibleProducts } from './catalog'

/** Oʻzbekcha apostrof turlari (oʻ, o‘, o', o`) bir xil hisoblanadi. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ʻʼ‘’'`´]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function searchProducts(catalog: Catalog, query: string): Product[] {
  const tokens = normalize(query).split(' ').filter(Boolean)
  if (tokens.length === 0) return []
  const categoryNames = new Map(catalog.categories.map((c) => [c.id, c.name]))

  return visibleProducts(catalog)
    .map((product) => {
      const title = normalize(`${product.name} ${categoryNames.get(product.categoryId) ?? ''}`)
      const body = normalize(
        [product.shortDescription, product.description, ...product.attributes.map((a) => a.value)].join(' '),
      )
      let score = 0
      for (const token of tokens) {
        if (title.includes(token)) score += 3
        else if (body.includes(token)) score += 1
        else return null
      }
      return { product, score }
    })
    .filter((r) => r !== null)
    .sort((a, b) => b.score - a.score || b.product.popularity - a.product.popularity)
    .map((r) => r.product)
}
