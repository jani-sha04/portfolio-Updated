import { useRef, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'

/**
 * 3D tilt that follows the pointer (desktop only), with a soft glare. Pass `max` in degrees.
 * Children keep their own layout; the wrapper only applies a perspective transform.
 */
export function Tilt({ children, max = 7, className = '' }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(px - 0.5) * 2 * max}deg`)
    el.style.setProperty('--rx', `${(0.5 - py) * 2 * max}deg`)
    el.style.setProperty('--gx', `${px * 100}%`)
    el.style.setProperty('--gy', `${py * 100}%`)
    el.dataset.active = '1'
  }
  const reset = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
    el.dataset.active = '0'
  }

  return (
    <div ref={ref} className={`tilt tilt-glare ${className}`} onPointerMove={onMove} onPointerLeave={reset}>
      {children}
    </div>
  )
}
