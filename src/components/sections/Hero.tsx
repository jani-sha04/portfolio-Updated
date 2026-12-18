import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Download, Mail } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { profile } from '../../data/profile'
import { useGoTo } from '../../lib/navigation'
import { Magnetic } from '../fx/Magnetic'
import { ParticleField } from '../fx/ParticleField'
import { PortraitStage } from '../fx/PortraitStage'
import { GithubIcon, LinkedinIcon } from '../ui/icons'
import { SplitWords } from '../ui/SplitWords'

function RotatingFocus() {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduce) return
    const id = window.setInterval(() => setI((v) => (v + 1) % profile.rotatingFocus.length), 2800)
    return () => window.clearInterval(id)
  }, [reduce])
  return (
    <p className="flex min-h-7 items-center gap-2 font-mono text-[0.82rem] text-mute sm:text-sm" aria-live="off">
      <span className="text-brand" aria-hidden>
        &gt;
      </span>
      <span className="relative inline-flex h-6 items-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={i}
            initial={reduce ? false : { y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? undefined : { y: -14, opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            {profile.rotatingFocus[i]}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="anim-blink inline-block h-4 w-[2px] bg-brand" aria-hidden />
    </p>
  )
}

/** Writes smoothed pointer offsets (−1…1) onto the element as --px/--py. Desktop pointers, motion allowed only. */
function usePointerParallax(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let raf = 0
    let inView = true
    const loop = () => {
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      el.style.setProperty('--px', x.toFixed(4))
      el.style.setProperty('--py', y.toFixed(4))
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 && inView ? requestAnimationFrame(loop) : 0
    }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2))
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([en]) => (inView = en.isIntersecting))
    io.observe(el)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [ref])
}

export function Hero() {
  const { goToSection } = useGoTo()
  const reduce = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  usePointerParallax(root)

  const item = (d: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: d, ease: [0.22, 1, 0.36, 1] as const } }

  return (
    <section ref={root} id="home" aria-labelledby="hero-title" className="relative isolate overflow-hidden pb-20 pt-24 sm:pt-28 lg:min-h-[100svh] lg:pb-20 lg:pt-24">
      {/* atmosphere: particles + connection lines, circuit texture, light */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="circuit absolute inset-0 opacity-70" />
        <div className="absolute inset-0">
          <ParticleField />
        </div>
        <div className="absolute -left-40 top-10 h-[30rem] w-[30rem] rounded-full blur-3xl" style={{ background: 'var(--glow-a)' }} />
        <div className="absolute -right-24 top-24 h-[34rem] w-[34rem] rounded-full blur-3xl" style={{ background: 'var(--glow-b)' }} />
      </div>

      <div className="mx-auto grid w-full max-w-[88rem] items-center gap-6 px-[clamp(1.1rem,4vw,2.5rem)] lg:grid-cols-[1fr_1fr] lg:gap-4 xl:gap-10">
        {/* portrait first on small screens: the photograph is the centrepiece */}
        <motion.div className="order-first lg:order-last" initial={reduce ? false : { opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
          <PortraitStage />
        </motion.div>

        <div className="relative z-10 lg:-mr-10 xl:-mr-16">
          <motion.div {...item(0)}>
            <a
              href="#experience"
              onClick={(e) => {
                e.preventDefault()
                goToSection('experience')
              }}
              className="float-chip inline-flex min-h-10 max-w-full items-center gap-2.5 rounded-full py-1.5 pl-3 pr-4 text-[0.8rem] text-mute transition-colors hover:text-ink"
            >
              <span className="relative flex h-2 w-2" aria-hidden>
                <span data-anim className="absolute inset-0 rounded-full bg-ok" style={{ animation: 'pulse-ring 2s ease-out infinite' }} />
                <span className="relative h-2 w-2 rounded-full bg-ok" />
              </span>
              <span className="min-w-0 truncate">
                Currently at <strong className="font-semibold text-ink">{profile.company}</strong> · {profile.title}
              </span>
            </a>
          </motion.div>

          <h1 id="hero-title" className="display mt-6 text-[clamp(2.3rem,5.2vw,4.6rem)]">
            <SplitWords as="span" text={profile.heroHeading[0]} immediate delay={0.15} className="block" />
            <SplitWords as="span" text={profile.heroHeading[1]} immediate delay={0.55} gradientFrom={0} className="block" />
          </h1>

          <motion.p className="mt-6 max-w-xl text-[1.04rem] leading-relaxed text-mute sm:text-lg" {...item(0.9)}>
            {profile.heroIntro}
          </motion.p>

          <motion.div className="mt-5" {...item(1)}>
            <RotatingFocus />
          </motion.div>

          <motion.div className="mt-8 flex flex-wrap items-center gap-3" {...item(1.1)}>
            <Magnetic>
              <a href={profile.resumeUrl} download={profile.resumeFileName} className="btn btn-primary">
                <Download size={16} aria-hidden /> Download Resume
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault()
                  goToSection('projects')
                }}
                className="btn"
              >
                Explore Projects <ArrowRight size={16} aria-hidden />
              </a>
            </Magnetic>
          </motion.div>

          <motion.div className="mt-6 flex flex-wrap items-center gap-2.5" {...item(1.2)}>
            <Magnetic>
              <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className="btn !h-11 !w-11 !min-h-0 !p-0">
                <GithubIcon />
              </a>
            </Magnetic>
            <Magnetic>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)" className="btn !h-11 !w-11 !min-h-0 !p-0">
                <LinkedinIcon />
              </a>
            </Magnetic>
            <Magnetic>
              <a href={`mailto:${profile.email}`} className="btn !min-h-11 !px-3.5 text-[0.85rem]">
                <Mail size={16} aria-hidden />
                <span className="max-w-[11rem] truncate xs:max-w-none">{profile.email}</span>
              </a>
            </Magnetic>
          </motion.div>
        </div>
      </div>

      {/* scroll cue */}
      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault()
          goToSection('about')
        }}
        aria-label="Scroll to About"
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[0.66rem] uppercase tracking-[0.2em] text-faint transition-colors hover:text-ink lg:flex"
      >
        Scroll
        <span aria-hidden className="relative h-9 w-[1.5px] overflow-hidden rounded-full bg-[var(--line-strong)]">
          <span className="fx-scroll-nudge absolute left-0 top-0 h-3 w-full rounded-full bg-brand" />
        </span>
      </a>
    </section>
  )
}
