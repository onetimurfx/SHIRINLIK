import { useEffect } from 'react'

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | SHIRINLIK` : 'SHIRINLIK — shirinliklar doʻkoni'
  }, [title])
}
