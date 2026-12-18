import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowUpRight, ExternalLink } from 'lucide-react'
import { useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TechMark } from '../../lib/tech'
import type { Project } from '../../types'
import { Magnetic } from '../fx/Magnetic'
import { Tilt } from '../fx/Tilt'
import { GithubIcon } from '../ui/icons'
import { Reveal } from '../ui/Reveal'
import { SplitWords } from '../ui/SplitWords'
import { ProjectVisual } from '../visuals/ProjectVisual'

export type ShowcaseLayout = 'a' | 'b' | 'c' | 'd'

/** Real stage-by-stage exploration: buttons come from the project's own architecture layers. */
function Explorer({ project }: { project: Project }) {
  const layers = project.caseStudy.architecture.layers
  const [i, setI] = useState(0)
  const L = layers[i]
  return (
    <div className="mt-7">
      <p className="mb-2.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-faint">Explore the architecture</p>
      <div role="tablist" aria-label={`${project.name} architecture layers`} className="flex flex-wrap gap-1.5">
        {layers.map((l, n) => (
          <button
            key={l.label}
            role="tab"
            type="button"
            id={`${project.slug}-tab-${n}`}
            aria-selected={n === i}
            aria-controls={`${project.slug}-panel`}
            onClick={() => setI(n)}
            className={`min-h-9 rounded-full border px-3 text-[0.78rem] font-medium transition-colors ${
              n === i ? 'border-brand bg-[color-mix(in_srgb,var(--brand)_14%,transparent)] text-ink' : 'border-line text-mute hover:text-ink'
            }`}
          >
            <span className="mr-1.5 font-mono text-[0.66rem] text-faint">{n + 1}</span>
            {l.label}
          </button>
        ))}
      </div>
      <div id={`${project.slug}-panel`} role="tabpanel" aria-labelledby={`${project.slug}-tab-${i}`} className="mt-3 min-h-[4.5rem] border-l-2 border-brand pl-4">
        <motion.ul key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="space-y-1.5">
          {L.nodes.map((n) => (
            <li key={n.name} className="text-[0.9rem]">
              <span className="font-semibold text-ink">{n.name}</span>
              {n.note && <span className="text-mute"> · {n.note}</span>}
            </li>
          ))}
        </motion.ul>
      </div>
    </div>
  )
}

function Links({ project }: { project: Project }) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <Magnetic>
        <Link
          to={`/projects/${project.slug}`}
          data-cursor="project"
          aria-label={`${project.name}: view case study`}
          className="btn btn-primary"
        >
          View case study <ArrowUpRight size={16} aria-hidden />
        </Link>
      </Magnetic>
      {project.github && (
        <Magnetic>
          <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} source on GitHub (opens in a new tab)`} className="btn">
            <GithubIcon size={16} /> Source
          </a>
        </Magnetic>
      )}
      {project.live && (
        <Magnetic>
          <a href={project.live} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} live demo (opens in a new tab)`} className="btn">
            <ExternalLink size={16} aria-hidden /> Live demo
          </a>
        </Magnetic>
      )}
      {!project.github && project.githubNote && <span className="text-sm text-faint">Source: not published yet</span>}
    </div>
  )
}

function TechRow({ project, limit }: { project: Project; limit?: number }) {
  const tags = limit ? project.tags.slice(0, limit) : project.tags
  return (
    <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
      {tags.map((t) => (
        <li key={t} className="group/t inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[0.78rem] text-mute transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--line-strong)] hover:text-ink">
          <TechMark name={t} size={15} className="transition-transform duration-500 group-hover/t:rotate-[360deg]" />
          {t}
        </li>
      ))}
    </ul>
  )
}

/** The visual: tilt + animated gradient border + pointer spotlight + scroll parallax on the artwork. */
function Stage({ project, className = '', ratio = '294/196' }: { project: Project; className?: string; ratio?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [26, -26])
  return (
    <div ref={ref} className={className}>
      <Tilt max={6}>
        <div className="gborder spot relative overflow-hidden p-2.5 sm:p-3" style={{ '--r': '1.6rem', borderRadius: '1.6rem', background: 'var(--panel-solid)', boxShadow: 'var(--shadow-pop)' } as CSSProperties}>
          <motion.div style={{ y: reduce ? 0 : y, aspectRatio: ratio }} className="scale-[1.07]">
            <ProjectVisual kind={project.visual} className="h-full w-full" />
          </motion.div>
          {/* pointer shortcut to the case study; keyboard and screen-reader users use the "View case study" link */}
          <div data-cursor="project" aria-hidden onClick={() => navigate(`/projects/${project.slug}`)} className="absolute inset-0 z-10" />
        </div>
      </Tilt>
    </div>
  )
}

function Numeral({ n, className = '' }: { n: number; className?: string }) {
  return (
    <span aria-hidden className={`display outline-text pointer-events-none absolute select-none text-[clamp(6rem,16vw,13rem)] leading-none opacity-50 ${className}`}>
      {String(n).padStart(2, '0')}
    </span>
  )
}

export function ProjectShowcase({ project, index, layout }: { project: Project; index: number; layout: ShowcaseLayout }) {
  const n = index + 1
  const title = (cls: string) => <SplitWords as="h3" text={project.name} className={`display relative ${cls}`} stagger={0.07} />
  const category = <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-brand">{project.category}</p>
  const contrib = (
    <div>
      <p className="mb-1.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-faint">What I built</p>
      <p className="text-[0.96rem] leading-relaxed text-mute">{project.contribution}</p>
    </div>
  )

  if (layout === 'a')
    return (
      <article className="relative py-12 lg:py-20" aria-label={project.name}>
        <Numeral n={n} className="right-0 top-0 hidden lg:block" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          <div>
            {category}
            {title('mt-4 text-[clamp(2.3rem,5.4vw,4.6rem)]')}
            <Reveal delay={0.2}>
              <p className="mt-5 max-w-lg text-[1.08rem] leading-relaxed text-ink/90">{project.tagline}</p>
              <p className="mt-4 max-w-lg text-[0.96rem] leading-relaxed text-mute">{project.summary}</p>
              <div className="mt-6 max-w-lg">{contrib}</div>
              <TechRow project={project} />
              <Explorer project={project} />
              <Links project={project} />
            </Reveal>
          </div>
          <Reveal kind="right" delay={0.1} className="order-first lg:order-last">
            <Stage project={project} />
          </Reveal>
        </div>
      </article>
    )

  if (layout === 'b')
    return (
      <article className="relative py-12 lg:py-20" aria-label={project.name}>
        <Numeral n={n} className="left-0 top-0 hidden lg:block" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6">
          <Reveal kind="left" delay={0.1} className="order-2 lg:order-1">
            <Stage project={project} />
          </Reveal>
          <div className="relative z-20 order-1 lg:order-2">
            <div className="lg:-ml-28">
              {category}
              {title('mt-4 text-[clamp(2.3rem,5.4vw,4.6rem)] lg:[text-shadow:0_0_36px_var(--canvas),0_0_12px_var(--canvas)]')}
            </div>
            <Reveal delay={0.2}>
              <p className="mt-5 max-w-md text-[1.08rem] leading-relaxed text-ink/90">{project.tagline}</p>
              <p className="mt-4 max-w-md text-[0.96rem] leading-relaxed text-mute">{project.summary}</p>
              <div className="mt-6 max-w-md">{contrib}</div>
              <TechRow project={project} />
              <Explorer project={project} />
              <Links project={project} />
            </Reveal>
          </div>
        </div>
      </article>
    )

  if (layout === 'c')
    return (
      <article className="relative py-12 lg:py-20" aria-label={project.name}>
        <div className="relative text-center">
          <div className="flex justify-center">{category}</div>
          {title('mx-auto mt-4 max-w-4xl text-[clamp(2.4rem,6.4vw,5.6rem)]')}
          <Reveal delay={0.15}>
            <p className="mx-auto mt-5 max-w-2xl text-[1.1rem] leading-relaxed text-ink/90">{project.tagline}</p>
          </Reveal>
        </div>
        <Reveal kind="scale" delay={0.1} className="relative mx-auto mt-10 max-w-4xl">
          <Stage project={project} ratio="294/196" />
        </Reveal>
        <Reveal delay={0.15} className="relative mx-auto mt-10 grid max-w-5xl gap-8 md:grid-cols-3">
          <div>
            <p className="mb-1.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-faint">Overview</p>
            <p className="text-[0.96rem] leading-relaxed text-mute">{project.summary}</p>
          </div>
          {contrib}
          <div>
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-faint">Stack</p>
            <TechRow project={project} />
          </div>
        </Reveal>
        <div className="mx-auto max-w-3xl">
          <Explorer project={project} />
          <Links project={project} />
        </div>
      </article>
    )

  return (
    <article className="relative py-12 lg:py-20" aria-label={project.name}>
      <Numeral n={n} className="right-0 top-0 hidden lg:block" />
      <div className="relative grid items-start gap-10 lg:grid-cols-[3rem_1fr_0.9fr] lg:gap-10">
        <p aria-hidden className="hidden font-mono text-[0.72rem] uppercase tracking-[0.3em] text-faint [writing-mode:vertical-rl] lg:block lg:rotate-180">
          {project.category}
        </p>
        <div>
          <p className="lg:hidden">{category}</p>
          {title('mt-2 text-[clamp(2.3rem,5.4vw,4.6rem)] lg:mt-0')}
          <Reveal delay={0.2}>
            <blockquote className="mt-6 border-l-2 border-brand pl-5 text-[1.2rem] font-medium leading-snug text-ink">{project.tagline}</blockquote>
            <p className="mt-5 max-w-lg text-[0.96rem] leading-relaxed text-mute">{project.summary}</p>
            <div className="mt-6 max-w-lg">{contrib}</div>
            <TechRow project={project} />
            <Explorer project={project} />
            <Links project={project} />
          </Reveal>
        </div>
        <Reveal kind="clip-up" delay={0.1} className="order-first lg:order-last lg:mt-16">
          <Stage project={project} />
        </Reveal>
      </div>
    </article>
  )
}
