import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Trophy } from 'lucide-react'
import type { CSSProperties } from 'react'
import { achievements, certifications, education } from '../../data/credentials'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

function Medal() {
  return (
    <span className="relative grid h-20 w-20 shrink-0 place-items-center sm:h-24 sm:w-24" aria-hidden>
      <svg className="fx-spin absolute inset-0" style={{ '--d': '36s' } as CSSProperties} viewBox="0 0 96 96">
        <circle cx="48" cy="48" r="45" fill="none" stroke="var(--warn)" strokeWidth="1.2" strokeDasharray="3 7" opacity=".8" />
        <circle cx="48" cy="48" r="38" fill="none" stroke="var(--line-strong)" strokeWidth="1" />
      </svg>
      <span className="grid h-14 w-14 place-items-center rounded-full text-[var(--warn)] sm:h-16 sm:w-16" style={{ background: 'color-mix(in srgb, var(--warn) 12%, transparent)' }}>
        <Trophy size={26} />
      </span>
    </span>
  )
}

export function Credentials() {
  const reduce = useReducedMotion()
  return (
    <section id="achievements" aria-labelledby="cred-title" className="section overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-1/3 -z-10 h-[30rem] w-[30rem] rounded-full blur-3xl [background:var(--glow-a)]" />
      <div className="container-x">
        <SectionHeading eyebrow="05 · Credentials" id="cred-title" title="Certifications, achievements and education" />

        {/* certifications: an index of rows that shift and light up on hover */}
        <div id="certifications" className="scroll-mt-24">
          <h3 className="mb-2 font-mono text-[0.74rem] uppercase tracking-[0.18em] text-faint">Certifications</h3>
          <ul className="border-t border-line">
            {certifications.map((c, i) => (
              <Reveal as="li" key={c.title} kind="clip" delay={i * 0.06} className="border-b border-line">
                <div className="group relative grid items-center gap-x-6 gap-y-1 overflow-hidden py-5 transition-[padding] duration-500 hover:pl-3 sm:grid-cols-[3rem_1fr_auto] sm:py-7 sm:hover:pl-6">
                  <span aria-hidden className="pointer-events-none absolute inset-0 -z-0 origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100" style={{ background: 'linear-gradient(90deg, color-mix(in srgb, var(--brand) 11%, transparent), transparent 70%)' }} />
                  <span className="relative font-mono text-sm text-faint">{String(i + 1).padStart(2, '0')}</span>
                  <div className="relative min-w-0">
                    <h4 className={`font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-1 ${c.highlight ? 'text-[clamp(1.25rem,2.8vw,2rem)]' : 'text-[clamp(1.05rem,2.2vw,1.45rem)]'}`}>{c.title}</h4>
                    <p className="mt-1 text-sm text-mute">{c.issuer}</p>
                  </div>
                  <div className="relative flex items-center gap-4 sm:justify-end">
                    <span className="font-mono text-xs text-faint">{c.date}</span>
                    {c.verifyUrl ? (
                      <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" className="btn !min-h-9 !px-3 text-[0.8rem]">
                        Verify <ArrowUpRight size={14} aria-hidden />
                      </a>
                    ) : (
                      <ArrowUpRight size={18} aria-hidden className="text-faint opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-brand group-hover:opacity-100" />
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        {/* achievements: two large statements */}
        <div id="achievements-list" className="mt-24 scroll-mt-24 sm:mt-32">
          <h3 className="mb-8 font-mono text-[0.74rem] uppercase tracking-[0.18em] text-faint">Achievements</h3>
          <ul className="grid gap-12 md:grid-cols-2 md:gap-10">
            {achievements.map((a, i) => (
              <Reveal as="li" key={a.event} kind={i ? 'right' : 'left'} delay={i * 0.1} className={i ? 'md:mt-16' : ''}>
                <div className="flex items-start gap-5">
                  <Medal />
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-faint">{a.date}</p>
                    <p className="display mt-1 text-[clamp(1.9rem,4vw,3rem)]">
                      <span className="text-grad">{a.title}</span>
                    </p>
                    <p className="mt-2 text-[1rem] text-mute">{a.event}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        {/* education: a path with the score as the display figure */}
        <div id="education" className="mt-24 scroll-mt-24 sm:mt-32">
          <h3 className="mb-8 font-mono text-[0.74rem] uppercase tracking-[0.18em] text-faint">Education</h3>
          <ol className="relative grid gap-12 lg:grid-cols-3 lg:gap-8">
            <motion.span
              aria-hidden
              className="absolute left-[7px] top-2 hidden h-[calc(100%-1rem)] w-px origin-top bg-[var(--line-strong)] max-lg:block lg:left-0 lg:top-[7px] lg:h-px lg:w-full lg:origin-left"
              initial={reduce ? false : { scaleY: 0, scaleX: 0 }}
              whileInView={{ scaleY: 1, scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />
            {education.map((e, i) => (
              <Reveal as="li" key={e.school} delay={i * 0.12} kind="up" className="relative pl-8 lg:pl-0 lg:pt-9">
                <span
                  aria-hidden
                  className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 bg-[var(--canvas)] lg:top-0"
                  style={{ borderColor: e.current ? 'var(--brand)' : 'var(--line-strong)' }}
                />
                <p className="font-mono text-xs text-faint">{e.period}</p>
                <p className="display mt-3 text-[clamp(2.4rem,5vw,3.6rem)]">
                  <span className={e.current ? 'text-grad' : 'text-ink'}>{e.score.replace('CGPA ', '')}</span>
                  {e.score.startsWith('CGPA') && <span className="ml-2 font-mono text-sm font-normal tracking-normal text-faint">CGPA</span>}
                </p>
                <p className="mt-3 text-[1.05rem] font-semibold">{e.school}</p>
                <p className="mt-1 text-sm text-mute">{e.program}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
