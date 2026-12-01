import { Link } from 'react-router-dom'
import { Photo } from '../components/ui/Photo'
import { useTitle } from '../hooks/useTitle'
import { useCatalog } from '../store/CatalogProvider'

export function CategoriesPage() {
  const { categories, products } = useCatalog()
  useTitle('Kategoriyalar')
  return (
    <div className="shell">
      <h1 className="mb-6 text-4xl text-berry-900 sm:text-6xl">Kategoriyalar</h1>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        {categories.map((c) => (
          <li key={c.id}>
            <Link to={`/katalog/${c.slug}`} className="group relative block h-full overflow-hidden rounded-[2rem] shadow-xl shadow-berry-900/15">
              <Photo src={c.image} alt="" sizes="(min-width: 1024px) 290px, 50vw" className="aspect-[3/4] h-full" />
              <span className="glass absolute inset-x-2 bottom-2 block rounded-[1.5rem] p-3 sm:p-4">
                <span className="block font-display text-lg font-semibold group-hover:text-berry-600 sm:text-2xl">{c.name}</span>
                <span className="mt-0.5 hidden text-sm sm:block">{c.description}</span>
                <span className="mt-1 block text-xs font-semibold text-berry-700">
                  {products.filter((p) => p.categoryId === c.id).length} ta mahsulot
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
