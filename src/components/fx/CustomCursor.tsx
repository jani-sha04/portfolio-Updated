import { useEffect, useRef, useState } from 'react'

type State = 'idle' | 'link' | 'project' | 'drag' | 'hidden'

const INTERACTIVE = 'a[href], button, [role="button"], [role="tab"], summary, label[for], [data-cursor="link"]'
const NATIVE = 'input, textarea, select, [contenteditable="true"]'

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  r: number
}

/**
 * Custom cursor for desktop pointers: a glowing dot, a smoothly trailing ring that grows over links and
 * projects, magnetic attraction for `[data-magnetic]` elements and a faint light trail.
 * Disabled entirely on touch devices; the trail and magnetism are disabled under reduced motion.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const ringPos = useRef<HTMLDivElement>(null)
  const dotPos = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const trail = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setEnabled(fine.matches)
    sync()
    fine.addEventListener('change', sync)
    return () => fine.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.documentElement.classList.add('cursor-fx')

    const el = root.current!
    const ring = ringPos.current!
    const dot = dotPos.current!
    const lbl = label.current!
    const canvas = trail.current!
    const ctx = canvas.getContext('2d')!

    let mx = -100
    let my = -100
    let rx = -100
    let ry = -100
    let raf = 0
    let state: State = 'hidden'
    let magnet: HTMLElement | null = null
    let seen = false
    const sparks: Spark[] = []
    let dpr = 1

    const setState = (s: State) => {
      if (s === state) return
      state = s
      el.dataset.state = s
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const readColor = () => getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#6c93ff'
    let color = readColor()
    const themeObs = new MutationObserver(() => (color = readColor()))
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const tick = () => {
      // ring follows with easing; magnetic targets pull it toward their centre
      let tx = mx
      let ty = my
      if (magnet && !reduce) {
        const r = magnet.getBoundingClientRect()
        tx = mx + (r.left + r.width / 2 - mx) * 0.35
        ty = my + (r.top + r.height / 2 - my) * 0.35
      }
      const k = reduce ? 1 : 0.17
      rx += (tx - rx) * k
      ry += (ty - ry) * k
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`

      // light trail
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr)
      let alive = false
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.life -= 1
        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        alive = true
        s.x += s.vx
        s.y += s.vy
        const a = s.life / s.max
        ctx.globalAlpha = a * 0.55
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r * a + 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      const settled = Math.abs(tx - rx) < 0.1 && Math.abs(ty - ry) < 0.1
      raf = settled && !alive && !magnet ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    let lastX = 0
    let lastY = 0
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      mx = e.clientX
      my = e.clientY
      if (!seen) {
        seen = true
        rx = mx
        ry = my
        setState('idle')
      }
      // trail
      if (!reduce) {
        const d = Math.hypot(mx - lastX, my - lastY)
        if (d > 7 && sparks.length < 36) {
          sparks.push({ x: mx, y: my, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, life: 26, max: 26, r: 2.4 + Math.random() * 1.6 })
          lastX = mx
          lastY = my
        }
      }
      // magnetic elements: pull toward the pointer while it is near
      if (!reduce) applyMagnet(e.clientX, e.clientY)
      wake()
    }

    const magnets = () => Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic]'))
    const applyMagnet = (x: number, y: number) => {
      for (const m of magnets()) {
        const r = m.getBoundingClientRect()
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        const reach = Math.max(r.width, r.height) / 2 + 46
        const dx = x - cx
        const dy = y - cy
        if (Math.hypot(dx, dy) < reach) {
          m.style.transition = 'transform 0.12s ease-out'
          m.style.transform = `translate3d(${dx * 0.28}px, ${dy * 0.28}px, 0)`
        } else if (m.style.transform) {
          m.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
          m.style.transform = ''
        }
      }
    }

    const onOver = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const t = e.target as HTMLElement | null
      if (!t || !t.closest) return
      if (t.closest(NATIVE)) {
        setState('hidden')
        magnet = null
        return
      }
      const proj = t.closest<HTMLElement>('[data-cursor="project"]')
      if (proj) {
        lbl.textContent = proj.dataset.cursorLabel || 'View'
        setState('project')
        magnet = null
        return
      }
      if (t.closest('[data-cursor="drag"]')) {
        setState('drag')
        magnet = null
        return
      }
      if (t.closest(INTERACTIVE)) {
        setState('link')
        magnet = t.closest<HTMLElement>('[data-magnetic]') ? (t.closest('[data-magnetic]') as HTMLElement) : null
        return
      }
      setState('idle')
      magnet = null
    }
    const onDown = () => (el.dataset.down = '1')
    const onUp = () => (el.dataset.down = '0')
    const onLeave = () => setState('hidden')
    const onEnter = () => seen && setState('idle')

    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    document.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerup', onUp, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.documentElement.addEventListener('pointerenter', onEnter)

    return () => {
      document.documentElement.classList.remove('cursor-fx')
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.documentElement.removeEventListener('pointerenter', onEnter)
      window.removeEventListener('resize', resize)
      themeObs.disconnect()
      cancelAnimationFrame(raf)
      magnets().forEach((m) => (m.style.transform = ''))
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <canvas ref={trail} className="cfx-trail" aria-hidden />
      <div ref={root} className="cfx" data-state="hidden" aria-hidden>
        <div ref={ringPos} className="cfx-pos">
          <div className="cfx-ring">
            <span ref={label} className="cfx-label">
              View
            </span>
          </div>
        </div>
        <div ref={dotPos} className="cfx-pos">
          <div className="cfx-dot" />
        </div>
      </div>
    </>
  )
}
