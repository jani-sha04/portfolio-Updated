import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { BackToTop } from './components/layout/BackToTop'
import { Footer } from './components/layout/Footer'
import { Navbar } from './components/layout/Navbar'
import { CustomCursor } from './components/fx/CustomCursor'
import { ScrollProgress } from './components/fx/ScrollProgress'
import { SpotlightProvider } from './components/ui/Spotlight'
import { ThemeProvider } from './lib/theme'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

const ProjectPage = lazy(() => import('./pages/ProjectPage').then((m) => ({ default: m.ProjectPage })))
const AssistantWidget = lazy(() => import('./components/assistant/AssistantWidget').then((m) => ({ default: m.AssistantWidget })))

/** Scrolls to the hash target after navigation, or to the top on a new page. */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    const attempt = () => {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: tries === 0 ? 'instant' : 'smooth', block: 'start' })
      else if (tries++ < 10) window.setTimeout(attempt, 60)
    }
    attempt()
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ScrollManager />
        <SpotlightProvider />
        <ScrollProgress />
        <CustomCursor />
        <Navbar />
        <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/projects/:slug" element={<ProjectPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Footer />
        <BackToTop />
        <Suspense fallback={null}>
          <AssistantWidget />
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  )
}
