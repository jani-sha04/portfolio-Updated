import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { PencilLine } from 'lucide-react'
import { useRef } from 'react'
import { experience, type ExperienceItem } from '../../data/experience'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'
import { SplitWords } from '../ui/SplitWords'

function Placeholder({ item }: { item: ExperienceItem }) {
  const missing = [
    !item.period && 'Start date',
    item.responsibilities.length === 0 && 'Responsibilities',
    item.technologies.length === 0 && 'Technologies',
  ].filter(Boolean) as string[]
  if (!missing.length) return null
  return (
    <div className="mt-6 max-w-xl rounded-2xl border border-dashed border-[var(--line-strong)] p-4" role="note" aria-label="Placeholder for details to be added">
      <p className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-widest text-faint">
        <PencilLine size={13} aria-hidden /> Details to be added
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {missing.map((m) => (
          <span key={m} className="chip border-dashed">
            {m}
          </span>
        ))}
      </div>
    </div>
  )
}

function Entry({ item, index }: { item: ExperienceItem; index: number }) {
  const work = item.kind === 'work'
  return (
    <Reveal as="li" kind={index % 2 ? 'right' : 'left'} className="relative pl-9 sm:pl-14">
      {/* node on the spine */}
      <span
        aria-hidden
        className="absolute left-0 top-3 grid h-[18px] w-[18px] -translate-x-[8px] place-items-center rounded-full border-2 bg-[var(--canvas)] sm:top-5"
        style={{ borderColor: item.current ? 'var(--brand)' : 'var(--line-strong)' }}
      >
        {item.current && <span data-anim className="absolute inset-[-6px] rounded-full border border-brand" style={{ animation: 'pulse-ring 2.4s ease-out infinite' }} />}
        {item.current && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
      </span>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-faint">{work ? 'Work experience' : 'Training'}</span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
          style={
            item.current
              ? { color: 'var(--ok)', borderColor: 'color-mix(in srgb, var(--ok) 40%, transparent)', background: 'color-mix(in srgb, var(--ok) 9%, transparent)' }
              : { color: 'var(--mute)', borderColor: 'var(--line)' }
          }
        >
          {item.current && <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden />}
          {item.status}
        </span>
        {item.period && <span className="font-mono text-xs text-faint">{item.period}</span>}
      </div>

      {/* organisation as display type */}
      <h3 className={`display mt-3 ${work ? 'text-[clamp(2.2rem,7vw,5.2rem)]' : 'text-[clamp(1.7rem,4.6vw,3.2rem)]'}`}>
        {work ? <span className="text-grad fx-gradtext">{item.org}</span> : <span>{item.org}</span>}
      </h3>
      <p className={`mt-2 font-medium ${work ? 'text-xl' : 'text-lg'} text-ink`}>{item.role}</p>

      {item.summary && <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-mute">{item.summary}</p>}

      {item.responsibilities.length > 0 && (
        <ul className="mt-4 max-w-2xl space-y-2 text-[0.96rem] text-mute">
          {item.responsibilities.map((r) => (
            <li key={r} className="flex gap-3">
              <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-brand" aria-hidden />
              {r}
            </li>
          ))}
        </ul>
      )}

      {item.technologies.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {item.technologies.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
      )}

      {work && <Placeholder item={item} />}
    </Reveal>
  )
}

export function Experience() {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 65%', 'end 55%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 })

  return (
    <section id="experience" aria-labelledby="exp-title" className="section">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 overflow-hidden">
        <SplitWords text="NOW" className="display outline-text block whitespace-nowrap text-center text-[clamp(8rem,30vw,26rem)] opacity-60" />
      </div>
      <div className="container-x">
        <SectionHeading eyebrow="02 · Experience" id="exp-title" title="Where I’m working now" />
        <ol ref={ref} className="relative max-w-4xl space-y-20 sm:space-y-24">
          <span aria-hidden className="absolute bottom-0 left-0 top-2 w-px bg-[var(--line)]" />
          <motion.span aria-hidden className="absolute bottom-0 left-0 top-2 w-px origin-top" style={{ scaleY: reduce ? 1 : fill, background: 'var(--grad)' }} />
          {experience.map((e, i) => (
            <Entry key={e.id} item={e} index={i} />
          ))}
        </ol>
      </div>
    </section>
  )
}
