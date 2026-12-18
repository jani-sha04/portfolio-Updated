import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { projects } from '../../data/projects'
import { consumePendingFilter, PROJECT_FILTER_EVENT } from '../../lib/navigation'
import type { Domain } from '../../types'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'
import { ProjectShowcase, type ShowcaseLayout } from './ProjectShowcase'

type Filter = 'all' | Domain
const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI' },
  { id: 'backend', label: 'Backend' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'devops', label: 'DevOps' },
]
const layouts: ShowcaseLayout[] = ['a', 'b', 'c', 'd']

export function Projects() {
  const [filter, setFilter] = useState<Filter>(() => {
    const f = consumePendingFilter() as Filter | null
    return f && filters.some((x) => x.id === f) ? f : 'all'
  })
  const reduce = useReducedMotion()

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<string>).detail as Filter
      if (filters.some((f) => f.id === d)) {
        setFilter(d)
        consumePendingFilter()
      }
    }
    window.addEventListener(PROJECT_FILTER_EVENT, on)
    return () => window.removeEventListener(PROJECT_FILTER_EVENT, on)
  }, [])

  const shown = projects.filter((p) => filter === 'all' || p.domains.includes(filter))

  return (
    <section id="projects" aria-labelledby="projects-title" className="section">
      <div aria-hidden className="circuit pointer-events-none absolute inset-0 -z-10 opacity-40" />
      <div className="container-x">
        <SectionHeading eyebrow="03 · Featured projects" id="projects-title" title="Things I’ve built, and how they work">
          Each project has a case study covering the problem, architecture, workflow and the engineering decisions behind it.
        </SectionHeading>

        <Reveal className="mb-6 flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Filter projects by domain" className="flex flex-wrap gap-2">
            {filters.map((f) => {
              const on = filter === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(f.id)}
                  className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${
                    on ? 'border-brand bg-[color-mix(in_srgb,var(--brand)_12%,transparent)] text-ink' : 'border-line text-mute hover:text-ink'
                  }`}
                >
                  {f.label}
                </button>
              )
            })}
          </div>
          <p className="ml-1 text-sm text-faint" aria-live="polite">
            {shown.length} of {projects.length} projects
          </p>
        </Reveal>

        <ul className="divide-y divide-[var(--line)]">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => (
              <motion.li
                key={p.slug}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduce ? undefined : { opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ProjectShowcase project={p} index={projects.indexOf(p)} layout={layouts[i % layouts.length]} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  )
}
