import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/** Scroll to a section on the home page, navigating there first if the visitor is on another route. */
export function scrollToId(id: string, behavior: ScrollBehavior = 'smooth') {
  if (id === 'home') {
    window.scrollTo({ top: 0, behavior })
    return true
  }
  const el = document.getElementById(id)
  if (!el) return false
  el.scrollIntoView({ behavior, block: 'start' })
  return true
}

export function useGoTo() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const goToSection = useCallback(
    (id: string) => {
      if (pathname === '/') {
        scrollToId(id)
        history.replaceState(null, '', id === 'home' ? '/' : `/#${id}`)
      } else {
        navigate({ pathname: '/', hash: id === 'home' ? '' : `#${id}` })
      }
    },
    [pathname, navigate],
  )

  const goToProject = useCallback((slug: string) => navigate(`/projects/${slug}`), [navigate])

  return { goToSection, goToProject }
}

/** Filter the project grid from anywhere (e.g. the AI assistant or the Engineering World explorer). */
export const PROJECT_FILTER_EVENT = 'portfolio:filter-projects'
let pendingFilter: string | null = null
export function filterProjects(domain: string) {
  pendingFilter = domain // survives a route change: Projects reads it when it mounts
  window.dispatchEvent(new CustomEvent(PROJECT_FILTER_EVENT, { detail: domain }))
}
export function consumePendingFilter() {
  const f = pendingFilter
  pendingFilter = null
  return f
}
