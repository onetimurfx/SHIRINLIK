/** Oʻzbekcha apostrof turlari (oʻ, o‘, o', o`) bir xil hisoblanadi. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ʻʼ‘’'`´]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
