import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Download, Menu, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { navItems, profile } from '../../data/profile'
import { useActiveSection } from '../../hooks/useActiveSection'
import { useGoTo } from '../../lib/navigation'
import { ThemeToggle } from './ThemeToggle'

export function Logo({ onClick }: { onClick: () => void }) {
  return (
    <a
      href="/"
      onClick={(e) => {
        e.preventDefault()
        onClick()
      }}
      className="group flex items-center gap-2.5 rounded-lg py-1 pr-2"
      title="Home"
    >
      <span aria-hidden className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-panel font-mono text-[0.8rem] font-semibold tracking-tight text-ink transition-colors group-hover:border-brand">
        <span className="text-grad">CJ</span>
      </span>
      <span className="sr-only text-[0.95rem] font-semibold tracking-tight xs:not-sr-only">{profile.name}</span>
    </a>
  )
}

export function Navbar() {
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const ids = useMemo(() => navItems.map((n) => n.id), [])
  const sectionActive = useActiveSection(ids)
  const active = onHome ? sectionActive : ''
  const { goToSection } = useGoTo()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  // close the menu if the viewport grows past the mobile breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const on = () => mq.matches && setOpen(false)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const go = (id: string) => {
    setOpen(false)
    goToSection(id)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[border-color,background-color] duration-300 ${
        scrolled || open ? 'glass border-b border-line' : 'border-b border-transparent'
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-brand focus:px-3 focus:py-2 focus:text-[var(--brand-ink)]"
      >
        Skip to content
      </a>
      <div className="container-x flex h-16 items-center justify-between gap-3">
        <Logo onClick={() => go('home')} />

        <nav aria-label="Primary" className="relative hidden items-center gap-0.5 lg:flex">
          {navItems.map((n) => {
            const isActive = active === n.id
            return (
              <a
                key={n.id}
                href={n.id === 'home' ? '/' : `/#${n.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  go(n.id)
                }}
                aria-current={isActive ? 'true' : undefined}
                className={`relative rounded-full px-3.5 py-2 text-[0.88rem] font-medium transition-colors ${
                  isActive ? 'text-ink' : 'text-mute hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full border border-line bg-panel"
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                {n.label}
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={profile.resumeUrl}
            download={profile.resumeFileName}
            className="btn btn-primary !min-h-11 !px-3.5 !py-2 text-[0.85rem]"
          >
            <Download size={15} aria-hidden />
            <span>Resume</span>
          </a>
          <ThemeToggle />
          <button
            type="button"
            className="btn !h-11 !w-11 !min-h-0 !p-0 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            className="border-t border-line lg:hidden"
            // opacity/transform only: animating height:auto makes Motion re-measure and restore the old scroll position,
            // which would cancel the smooth scroll that starts as the menu closes.
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <ul className="container-x grid gap-1 py-3">
              {navItems.map((n) => (
                <li key={n.id}>
                  <a
                    href={n.id === 'home' ? '/' : `/#${n.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      go(n.id)
                    }}
                    aria-current={active === n.id ? 'true' : undefined}
                    className={`flex min-h-12 items-center justify-between rounded-xl px-4 text-base font-medium ${
                      active === n.id ? 'bg-panel text-ink' : 'text-mute'
                    }`}
                  >
                    {n.label}
                    {active === n.id && <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
