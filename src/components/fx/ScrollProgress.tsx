import { motion, useScroll, useSpring } from 'motion/react'

/** Thin gradient bar at the very top that fills as the page is read. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const x = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.3 })
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left"
      style={{ scaleX: x, background: 'var(--grad)' }}
    />
  )
}
