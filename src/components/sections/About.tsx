import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { about, profile } from '../../data/profile'
import { projects } from '../../data/projects'
import { Terminal, type TermLine } from '../fx/Terminal'
import { Reveal } from '../ui/Reveal'
import { ScrollWords } from '../ui/ScrollWords'
import { SectionHeading } from '../ui/SectionHeading'

const colors = { ai: 'var(--violet)', backend: 'var(--brand)', cloud: 'var(--cyan)', devops: 'var(--teal)' } as const

const termLines: TermLine[] = [
  { cmd: 'whoami', out: `${profile.name.toLowerCase().replace(' ', '-')}: ${profile.title}` },
  { cmd: 'cat now.txt', out: `@ ${profile.company}\nB.Tech CSE, Lovely Professional University` },
  { cmd: 'ls projects/', out: projects.map((p) => p.slug + '/').join('  ') },
  { cmd: 'stack --core', out: 'python  fastapi  react  typescript  gemini  terraform  docker' },
]

export function About() {
  const reduce = useReducedMotion()
  const sec = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start end', 'end start'] })
  const blobY = useTransform(scrollYProgress, [0, 1], [-60, 80])
  const termY = useTransform(scrollYProgress, [0, 1], [30, -50])

  return (
    <section ref={sec} id="about" aria-labelledby="about-title" className="section overflow-hidden">
      <motion.div aria-hidden style={{ y: reduce ? 0 : blobY }} className="pointer-events-none absolute -right-40 top-10 -z-10 h-[32rem] w-[32rem] rounded-full blur-3xl [background:var(--glow-b)]" />
      <div className="container-x">
        <SectionHeading eyebrow="01 · About" id="about-title" title={about.lead} />

        <div className="grid gap-14 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16">
          <div>
            <div className="space-y-6 text-[clamp(1.08rem,1.9vw,1.4rem)] font-medium leading-[1.55] tracking-[-0.01em] text-ink">
              {about.paragraphs.map((p) => (
                <ScrollWords key={p} text={p} />
              ))}
            </div>

            <dl className="mt-10 grid grid-cols-1 gap-x-8 text-sm xs:grid-cols-2">
              {about.facts.map(([k, v], i) => (
                <Reveal key={k} delay={i * 0.06} kind="clip" className="border-t border-line py-3.5">
                  <dt className="font-mono text-[0.68rem] uppercase tracking-widest text-faint">{k}</dt>
                  <dd className="mt-1 font-medium text-ink">{v}</dd>
                </Reveal>
              ))}
            </dl>
            <p className="mt-2 text-sm text-faint">Based in {profile.location}.</p>
          </div>

          <motion.div style={{ y: reduce ? 0 : termY }} className="lg:pt-6">
            <Reveal kind="blur">
              <div className="fx-float [--amp:8px] [--d:8s] lg:-rotate-[1.2deg]">
                <Terminal lines={termLines} />
              </div>
            </Reveal>
          </motion.div>
        </div>

        {/* pillars: staggered columns instead of a card grid */}
        <ol className="mt-24 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:mt-32 lg:grid-cols-4 lg:gap-x-8">
          {about.pillars.map((p, i) => (
            <Reveal as="li" key={p.title} kind={i % 2 ? 'right' : 'left'} delay={i * 0.08} className={`relative ${i % 2 ? 'md:mt-14' : ''}`}>
              <span aria-hidden className="display outline-text block text-[4.5rem] leading-none sm:text-[5.5rem]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <motion.span
                aria-hidden
                className="mt-3 block h-[2px] origin-left"
                style={{ background: colors[p.domain as keyof typeof colors] }}
                initial={reduce ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: 0.2 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              />
              <h3 className="mt-4 text-[1.12rem] font-semibold">{p.title}</h3>
              <p className="mt-2 text-[0.93rem] leading-relaxed text-mute">{p.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
