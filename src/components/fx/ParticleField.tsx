import { useEffect, useRef } from 'react'

interface P {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  hue: 0 | 1 | 2
  node: boolean
}

/**
 * Hero background: drifting particles, connection lines and a few glowing nodes that react to the pointer.
 * Pauses off-screen / in background tabs, caps its pixel ratio, and renders one still frame under reduced motion.
 */
export function ParticleField({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let visible = true
    let parts: P[] = []
    let colors = ['#6c93ff', '#a184ff', '#45d6f3']
    let lineAlpha = 0.16
    const pointer = { x: -999, y: -999 }

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement)
      colors = ['--brand', '--violet', '--cyan'].map((v) => cs.getPropertyValue(v).trim() || '#6c93ff')
      lineAlpha = document.documentElement.dataset.theme === 'light' ? 0.2 : 0.14
    }

    const seed = () => {
      const count = Math.round(Math.min(70, Math.max(22, (w * h) / 17000)))
      parts = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.4 + 0.6,
        hue: (i % 3) as 0 | 1 | 2,
        node: i % 9 === 0,
      }))
    }

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      w = r.width
      h = r.height
      dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed()
      draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      const max = 118
      for (let i = 0; i < parts.length; i++) {
        const a = parts[i]
        for (let j = i + 1; j < parts.length; j++) {
          const b = parts[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < max) {
            ctx.globalAlpha = (1 - d / max) * lineAlpha * (a.node || b.node ? 2 : 1)
            ctx.strokeStyle = colors[a.hue]
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
        // pointer links
        const dp = Math.hypot(a.x - pointer.x, a.y - pointer.y)
        if (dp < 150) {
          ctx.globalAlpha = (1 - dp / 150) * 0.5
          ctx.strokeStyle = colors[a.hue]
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(pointer.x, pointer.y)
          ctx.stroke()
        }
      }
      for (const p of parts) {
        ctx.globalAlpha = p.node ? 0.95 : 0.6
        ctx.fillStyle = colors[p.hue]
        if (p.node) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 16)
          g.addColorStop(0, colors[p.hue])
          g.addColorStop(1, 'transparent')
          ctx.globalAlpha = 0.35
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(p.x, p.y, 16, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalAlpha = 0.95
          ctx.fillStyle = colors[p.hue]
        }
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.node ? p.r + 1.4 : p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    const step = () => {
      for (const p of parts) {
        // gentle repulsion from the pointer
        const dx = p.x - pointer.x
        const dy = p.y - pointer.y
        const d = Math.hypot(dx, dy)
        if (d < 110 && d > 0) {
          p.vx += (dx / d) * 0.02
          p.vy += (dy / d) * 0.02
        }
        p.vx *= 0.995
        p.vy *= 0.995
        p.x += p.vx
        p.y += p.vy
        if (p.x < -10) p.x = w + 10
        if (p.x > w + 10) p.x = -10
        if (p.y < -10) p.y = h + 10
        if (p.y > h + 10) p.y = -10
      }
      draw()
      raf = visible && !document.hidden && !paused() ? requestAnimationFrame(step) : 0
    }

    const paused = () => document.documentElement.dataset.motion === 'off'
    const start = () => {
      if (reduce || raf || paused()) return
      raf = requestAnimationFrame(step)
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
    }

    readColors()
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      if (visible) start()
    })
    io.observe(canvas)
    const themeObs = new MutationObserver(() => {
      readColors()
      if (reduce) draw()
      else start()
    })
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] })
    const onVis = () => !document.hidden && start()
    document.addEventListener('visibilitychange', onVis)
    if (fine && !reduce) window.addEventListener('pointermove', onMove, { passive: true })
    start()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      themeObs.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className={`pointer-events-none block h-full w-full ${className}`} />
}
