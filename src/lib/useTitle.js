import { useEffect } from 'react'
import { site } from '../config/site'

/** Per-route document title. */
export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — ${site.name}` : `${site.name} — ${site.tagline}`
  }, [title])
}
