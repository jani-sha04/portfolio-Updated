import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Theme = 'dark' | 'light'
interface ThemeCtx {
  theme: Theme
  toggle: () => void
  setTheme: (t: Theme) => void
}

const Ctx = createContext<ThemeCtx | null>(null)
const KEY = 'theme'

const readInitial = (): Theme => {
  if (typeof document === 'undefined') return 'dark'
  const attr = document.documentElement.dataset.theme
  return attr === 'light' ? 'light' : 'dark'
}

const apply = (t: Theme, animate: boolean) => {
  const root = document.documentElement
  if (animate) {
    root.classList.add('theme-switching')
    window.setTimeout(() => root.classList.remove('theme-switching'), 450)
  }
  root.dataset.theme = t
  root.style.colorScheme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#f6f5f1' : '#08090d')
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readInitial)

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t)
    apply(t, true)
    try {
      localStorage.setItem(KEY, t)
    } catch {
      /* storage unavailable (private mode): theme still applies for this session */
    }
  }, [])

  const toggle = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme])

  // Follow the OS preference only until the visitor makes an explicit choice.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = (e: MediaQueryListEvent) => {
      let stored: string | null = null
      try {
        stored = localStorage.getItem(KEY)
      } catch {
        /* ignore */
      }
      if (stored === 'light' || stored === 'dark') return
      const next: Theme = e.matches ? 'light' : 'dark'
      setThemeState(next)
      apply(next, true)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const value = useMemo(() => ({ theme, toggle, setTheme }), [theme, toggle, setTheme])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useTheme must be used inside ThemeProvider')
  return v
}
