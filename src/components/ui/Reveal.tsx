import { motion, useReducedMotion, type TargetAndTransition } from 'motion/react'
import type { ReactNode } from 'react'

export type RevealKind = 'up' | 'left' | 'right' | 'scale' | 'blur' | 'clip' | 'clip-up'

interface Props {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'li' | 'section' | 'article'
  kind?: RevealKind
}

const variants: Record<RevealKind, { from: TargetAndTransition; to: TargetAndTransition }> = {
  up: { from: { opacity: 0, y: 24 }, to: { opacity: 1, y: 0 } },
  left: { from: { opacity: 0, x: -56 }, to: { opacity: 1, x: 0 } },
  right: { from: { opacity: 0, x: 56 }, to: { opacity: 1, x: 0 } },
  scale: { from: { opacity: 0, scale: 0.9 }, to: { opacity: 1, scale: 1 } },
  blur: { from: { opacity: 0, filter: 'blur(14px)', scale: 1.03 }, to: { opacity: 1, filter: 'blur(0px)', scale: 1 } },
  clip: { from: { clipPath: 'inset(0 100% 0 0)', opacity: 0.4 }, to: { clipPath: 'inset(0 0% 0 0)', opacity: 1 } },
  'clip-up': { from: { clipPath: 'inset(100% 0 0 0)', opacity: 0.4 }, to: { clipPath: 'inset(0% 0 0 0)', opacity: 1 } },
}

/**
 * Scroll-triggered reveal with several motion patterns, so sections do not all fade up the same way.
 * Renders static content when the visitor prefers reduced motion.
 */
export function Reveal({ children, delay = 0, y, className, as = 'div', kind = 'up' }: Props) {
  const reduce = useReducedMotion()
  const Comp = motion[as]
  if (reduce) {
    const Plain = as
    return <Plain className={className}>{children}</Plain>
  }
  const v = variants[kind]
  const from = kind === 'up' && y !== undefined ? { ...v.from, y } : v.from
  return (
    <Comp
      className={className}
      initial={from}
      whileInView={v.to}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: kind === 'clip' || kind === 'clip-up' ? 0.9 : 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Comp>
  )
}
