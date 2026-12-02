import { useEffect } from 'react'
import { useSite } from '../store/SiteProvider'

export function useTitle(title?: string) {
  const name = useSite().site.brand.name
  useEffect(() => {
    document.title = title ? `${title} | ${name}` : `${name} — shirinliklar doʻkoni`
  }, [title, name])
}
