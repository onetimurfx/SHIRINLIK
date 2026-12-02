const cyr: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' }

/** “Pushti Tort!” → “pushti-tort”. Oʻzbek apostroflari tushirib qoldiriladi, kirill harflar lotinga oʻgiriladi. */
export function slugify(text: string): string {
  const latin = text
    .toLowerCase()
    .replace(/[ʻʼ‘’'`´]/g, '')
    .replace(/[а-яёўқғҳ]/g, (c) => cyr[c] ?? '')
  return latin.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

export function uniqueSlug(base: string, taken: Iterable<string>, fallback = 'element'): string {
  const used = new Set(taken)
  const root = slugify(base) || fallback
  if (!used.has(root)) return root
  for (let i = 2; ; i += 1) if (!used.has(`${root}-${i}`)) return `${root}-${i}`
}
