import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { Reveal } from './Reveal'
import { SplitWords } from './SplitWords'

/** Section heading: numbered eyebrow with a drawing rule, then a word-by-word masked title. */
export function SectionHeading({
  eyebrow,
  title,
  id,
  children,
  align = 'left',
  className = '',
}: {
  eyebrow: string
  title: string
  id?: string
  children?: ReactNode
  align?: 'left' | 'center'
  className?: string
}) {
  const reduce = useReducedMotion()
  return (
    <div className={`mb-10 max-w-3xl sm:mb-14 ${align === 'center' ? 'mx-auto text-center' : ''} ${className}`}>
      <div className={`mb-4 flex items-center gap-3 ${align === 'center' ? 'justify-center' : ''}`}>
        <p className="eyebrow">{eyebrow}</p>
        <motion.span
          aria-hidden
          className="h-px w-16 origin-left bg-[var(--line-strong)] sm:w-24"
          initial={reduce ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <SplitWords as="h2" id={id} text={title} className="h-section !text-[clamp(1.9rem,4.6vw,3.4rem)] !leading-[1.06] !tracking-[-0.035em]" />
      {children && (
        <Reveal delay={0.25}>
          <p className="mt-5 max-w-2xl text-[1.03rem] text-mute">{children}</p>
        </Reveal>
      )}
    </div>
  )
}
