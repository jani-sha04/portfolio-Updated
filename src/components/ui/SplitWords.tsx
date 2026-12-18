import { motion, useReducedMotion } from 'motion/react'
import { createElement } from 'react'

interface Props {
  text: string
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  className?: string
  id?: string
  delay?: number
  /** words (by index) that receive the gradient treatment */
  gradientFrom?: number
  /** start immediately instead of waiting for scroll */
  immediate?: boolean
  stagger?: number
}

/** Word-by-word masked reveal. The full text stays in the DOM (as one aria-label) for assistive tech. */
export function SplitWords({ text, as = 'span', className, id, delay = 0, gradientFrom, immediate = false, stagger = 0.06 }: Props) {
  const reduce = useReducedMotion()
  const words = text.split(' ')
  const children = words.map((w, i) => {
    const grad = gradientFrom !== undefined && i >= gradientFrom
    const inner = (
      <motion.span
        className={`inline-block ${grad ? 'text-grad fx-gradtext' : ''}`}
        initial={reduce ? false : { y: '110%', rotate: 4 }}
        {...(immediate ? { animate: { y: 0, rotate: 0 } } : { whileInView: { y: 0, rotate: 0 }, viewport: { once: true, margin: '0px 0px -10% 0px' } })}
        transition={{ duration: 0.75, delay: delay + i * stagger, ease: [0.22, 1, 0.36, 1] }}
        style={{ willChange: 'transform' }}
      >
        {w}
      </motion.span>
    )
    return (
      <span key={i} aria-hidden>
        <span className="mask-word">{inner}</span>
        {i < words.length - 1 ? ' ' : ''}
      </span>
    )
  })
  return createElement(as, { className, id }, <span className="sr-only">{text}</span>, children)
}
