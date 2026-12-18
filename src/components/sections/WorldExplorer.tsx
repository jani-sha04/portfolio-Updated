import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../../data/projects'
import { worldDomains } from '../../data/world'
import { filterProjects, useGoTo } from '../../lib/navigation'
import type { Domain } from '../../types'
import { TechMark } from '../../lib/tech'
import { Reveal } from '../ui/Reveal'

const colorOf: Record<Domain, string> = {
  ai: 'var(--violet)',
  backend: 'var(--brand)',
  cloud: 'var(--cyan)',
  devops: 'var(--teal)',
}

export function WorldExplorer() {
  const [active, setActive] = useState<Domain>('ai')
  const reduce = useReducedMotion()
  const { goToSection } = useGoTo()
  const tabsRef = useRef<HTMLDivElement>(null)
  const d = worldDomains.find((x) => x.id === active)!

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = worldDomains.length
    let next = i
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = n - 1
    else return
    e.preventDefault()
    setActive(worldDomains[next].id)
    ;(tabsRef.current?.querySelectorAll('[role=tab]')[next] as HTMLElement | undefined)?.focus()
  }

  return (
    <div id="world" className="mb-20 scroll-mt-24 sm:mb-28">
      <Reveal className="mb-6" kind="left">
        <p className="eyebrow mb-2">Explore my engineering world</p>
        <h3 className="text-2xl font-semibold sm:text-[1.7rem]">Pick a domain, see what I’ve built in it</h3>
      </Reveal>

      <Reveal className="gborder spot overflow-hidden" kind="blur"><div style={{ borderRadius: '1.5rem', background: 'var(--panel-solid)' }}>
        <div className="grid md:grid-cols-[15rem_1fr]">
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Engineering domains"
            aria-orientation="horizontal"
            className="scrollbar-thin flex gap-1 overflow-x-auto border-b border-line p-2 md:flex-col md:border-b-0 md:border-r md:p-3"
          >
            {worldDomains.map((w, i) => {
              const on = w.id === active
              return (
                <button
                  key={w.id}
                  id={`world-tab-${w.id}`}
                  role="tab"
                  aria-selected={on}
                  aria-controls="world-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(w.id)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`relative flex min-h-12 shrink-0 items-center gap-3 rounded-xl px-4 py-2 text-left transition-colors md:w-full ${
                    on ? 'text-ink' : 'text-mute hover:text-ink'
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="world-tab-bg"
                      className="absolute inset-0 -z-10 rounded-xl border border-line"
                      style={{ background: 'color-mix(in srgb, var(--ink) 5%, transparent)' }}
                      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colorOf[w.id] }} aria-hidden />
                  <span>
                    <span className="block text-[0.95rem] font-semibold">{w.label}</span>
                    <span className="hidden text-xs text-faint md:block">{w.short}</span>
                  </span>
                </button>
              )
            })}
          </div>

          <div id="world-panel" role="tabpanel" aria-labelledby={`world-tab-${active}`} tabIndex={0} className="relative min-h-[22rem] p-5 sm:p-8">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl" style={{ background: colorOf[active], opacity: 0.1 }} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="relative"
              >
                <p className="max-w-2xl text-[1.02rem] leading-relaxed text-mute">{d.statement}</p>

                <h4 className="mb-3 mt-7 font-mono text-[0.7rem] uppercase tracking-widest text-faint">Technologies</h4>
                <ul className="flex flex-wrap gap-2">
                  {d.tech.map((t) => (
                    <li key={t} className="chip !gap-2 !py-1.5 transition-transform hover:-translate-y-0.5" style={{ borderColor: `color-mix(in srgb, ${colorOf[active]} 35%, var(--line))` }}>
                      <TechMark name={t} size={14} />
                      {t}
                    </li>
                  ))}
                </ul>

                <h4 className="mb-3 mt-7 font-mono text-[0.7rem] uppercase tracking-widest text-faint">Related projects</h4>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {d.projects.map((slug) => {
                    const p = projects.find((x) => x.slug === slug)!
                    return (
                      <li key={slug}>
                        <Link
                          to={`/projects/${slug}`}
                          className="group flex min-h-14 items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 transition-colors hover:border-[var(--line-strong)] hover:bg-panel"
                        >
                          <span>
                            <span className="block text-[0.95rem] font-semibold">{p.name}</span>
                            <span className="block text-xs text-faint">{p.category.split(' · ')[0]}</span>
                          </span>
                          <ArrowUpRight size={16} aria-hidden className="shrink-0 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />
                        </Link>
                      </li>
                    )
                  })}
                </ul>

                <button
                  type="button"
                  className="btn mt-7"
                  onClick={() => {
                    filterProjects(active)
                    goToSection('projects')
                  }}
                >
                  Show only {d.label} projects <ArrowRight size={15} aria-hidden />
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div></Reveal>
    </div>
  )
}
