import { useEffect } from 'react'

const DEFAULT_TITLE = 'Chinni Janisha — AI-Native Software Engineer'

export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]')
    const prevDesc = meta?.getAttribute('content') ?? ''
    document.title = title ? `${title} — Chinni Janisha` : DEFAULT_TITLE
    if (description) meta?.setAttribute('content', description)
    return () => {
      document.title = DEFAULT_TITLE
      meta?.setAttribute('content', prevDesc)
    }
  }, [title, description])
}
