import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { levelMeta, skillCategories, type Skill, type SkillLevel } from '../../data/skills'
import { projects } from '../../data/projects'
import { TechMark } from '../../lib/tech'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'
import { WorldExplorer } from './WorldExplorer'

const levelColor: Record<SkillLevel, string> = {
  built: 'var(--brand)',
  certified: 'var(--violet)',
  trained: 'var(--cyan)',
  familiar: 'var(--faint)',
}
const levels = Object.keys(levelMeta) as SkillLevel[]
const tile: Record<SkillLevel, number> = { built: 64, certified: 58, trained: 54, familiar: 50 }

function Bubble({ s, i, on, dim, onPick }: { s: Skill; i: number; on: boolean; dim: boolean; onPick: () => void }) {
  const size = tile[s.level]
  return (
    <li
      className={`fx-float flex w-[5.4rem] flex-col items-center sm:w-[6rem] ${i % 2 ? 'mt-5' : ''} ${i % 3 === 0 ? 'sm:mt-2' : ''} transition-opacity duration-300 ${dim ? 'opacity-25' : ''}`}
      style={{ '--d': `${4.6 + (i % 5) * 0.9}s`, '--delay': `${(i % 7) * -0.7}s`, '--amp': `${6 + (i % 4) * 2.5}px` } as CSSProperties}
    >
      <button
        type="button"
        aria-pressed={on}
        onClick={onPick}
        title={`${s.name}: ${levelMeta[s.level].label}`}
        className="group flex w-full flex-col items-center gap-2 rounded-2xl p-1 outline-offset-2"
      >
        <span
          className="relative grid place-items-center rounded-[1.1rem] border bg-[var(--panel-solid)] transition-all duration-300 group-hover:[transform:perspective(320px)_rotateX(14deg)_rotateY(-16deg)_scale(1.14)] group-focus-visible:scale-110"
          style={{
            width: size,
            height: size,
            borderColor: on ? levelColor[s.level] : 'var(--line)',
            boxShadow: on ? `0 0 0 3px color-mix(in srgb, ${levelColor[s.level]} 28%, transparent), 0 14px 34px -10px ${levelColor[s.level]}` : 'var(--shadow-card)',
          }}
        >
          <TechMark name={s.name} size={size * 0.46} className="transition-transform duration-500 group-hover:scale-110" />
          <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[var(--panel-solid)]" style={{ background: levelColor[s.level] }} aria-hidden />
        </span>
        <span className={`text-center text-[0.74rem] font-medium leading-tight transition-colors ${on ? 'text-ink' : 'text-mute group-hover:text-ink'}`}>{s.name}</span>
      </button>
    </li>
  )
}

export function Skills() {
  const [level, setLevel] = useState<SkillLevel | 'all'>('all')
  const [picked, setPicked] = useState<string | null>(null)
  const reduce = useReducedMotion()
  const all = skillCategories.flatMap((c) => c.skills.map((s) => ({ ...s, cat: c.title })))
  const sel = all.find((s) => s.name === picked)

  return (
    <section id="skills" aria-labelledby="skills-title" className="section">
      <div className="container-x">
        <SectionHeading eyebrow="04 · Skills" id="skills-title" title="What I work with, and how I know it">
          Skills are labelled by the evidence behind them (a project, a certification or training), not by self-rated percentages.
        </SectionHeading>

        <WorldExplorer />

        {/* evidence filter + detail readout */}
        <Reveal className="-mx-1 mb-10 rounded-2xl px-1 py-3 sm:sticky sm:top-[4.4rem] sm:z-20 sm:bg-[var(--nav-bg)] sm:backdrop-blur-xl">
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Filter by evidence" className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={level === 'all'}
                onClick={() => setLevel('all')}
                className={`min-h-9 rounded-full border px-3.5 text-[0.8rem] font-medium transition-colors ${level === 'all' ? 'border-brand text-ink' : 'border-line text-mute hover:text-ink'}`}
              >
                All
              </button>
              {levels.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={level === l}
                  title={levelMeta[l].hint}
                  onClick={() => setLevel(level === l ? 'all' : l)}
                  className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 text-[0.8rem] font-medium transition-colors ${
                    level === l ? 'border-[var(--line-strong)] bg-panel text-ink' : 'border-line text-mute hover:text-ink'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: levelColor[l] }} aria-hidden />
                  {levelMeta[l].label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 min-h-[3.25rem] text-sm" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {sel ? (
                <motion.div key={sel.name} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.2 }}>
                  <p>
                    <strong className="text-ink">{sel.name}</strong> <span style={{ color: levelColor[sel.level] }}>· {levelMeta[sel.level].label}</span>
                    {sel.note && <span className="text-mute"> · {sel.note}</span>}
                  </p>
                  {sel.projects ? (
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-mute">
                      Used in
                      {sel.projects.map((slug) => (
                        <Link key={slug} to={`/projects/${slug}`} className="inline-flex min-h-8 items-center gap-1 rounded-md border border-line px-2 font-mono text-[0.72rem] text-mute transition-colors hover:border-brand hover:text-brand">
                          {projects.find((p) => p.slug === slug)?.name}
                          <ArrowUpRight size={12} aria-hidden />
                        </Link>
                      ))}
                    </p>
                  ) : (
                    <p className="mt-1 text-faint">{levelMeta[sel.level].hint}.</p>
                  )}
                </motion.div>
              ) : (
                <p key="hint" className="text-faint">
                  Select any technology to see the evidence behind it.
                </p>
              )}
            </AnimatePresence>
          </div>
        </Reveal>

        {/* floating constellations, one per category */}
        <div className="space-y-20 sm:space-y-28">
          {skillCategories.map((c, ci) => (
            <Reveal key={c.id} kind={ci % 2 ? 'right' : 'left'} className="relative" as="div">
              <div className={`relative grid gap-6 lg:gap-12 ${ci % 2 ? 'lg:grid-cols-[1fr_minmax(0,17rem)]' : 'lg:grid-cols-[minmax(0,17rem)_1fr]'}`}>
                <div className={ci % 2 ? 'lg:order-2' : ''}>
                  <span aria-hidden className="display outline-text block text-[clamp(3.4rem,7vw,5.5rem)] leading-[0.95]">
                    {String(ci + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-3 text-xl font-semibold">{c.title}</h3>
                  <p className="mt-1.5 text-sm text-mute">{c.blurb}</p>
                </div>
                <ul aria-label={`${c.title} skills`} className="relative flex flex-wrap content-start justify-center gap-x-3 gap-y-4 sm:gap-x-5 lg:justify-start">
                  {c.skills.map((s, i) => (
                    <Bubble key={s.name} s={s} i={i + ci} on={picked === s.name} dim={level !== 'all' && s.level !== level} onPick={() => setPicked(picked === s.name ? null : s.name)} />
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
