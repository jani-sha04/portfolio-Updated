import { useEffect, useMemo, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { useTheme } from '../../lib/theme'
import type { Domain } from '../../types'

interface Hub {
  id: Domain
  label: string
  ax: number
  ay: number
}
interface Leaf {
  label: string
  hub: Domain
}

const HUBS: Hub[] = [
  { id: 'ai', label: 'AI', ax: 0.27, ay: 0.3 },
  { id: 'backend', label: 'BACKEND', ax: 0.73, ay: 0.27 },
  { id: 'cloud', label: 'CLOUD', ax: 0.72, ay: 0.74 },
  { id: 'devops', label: 'DEVOPS', ax: 0.27, ay: 0.73 },
]

const LEAVES: Leaf[] = [
  ...['Gemini', 'RAG', 'LangGraph.js', 'Whisper', 'Piper', 'ChromaDB'].map((label) => ({ label, hub: 'ai' as const })),
  ...['Python', 'FastAPI', 'React', 'REST APIs', 'Next.js', 'SQLite'].map((label) => ({ label, hub: 'backend' as const })),
  ...['AWS', 'Lambda', 'Cognito', 'DynamoDB', 'EC2', 'Azure'].map((label) => ({ label, hub: 'cloud' as const })),
  ...['Terraform', 'Ansible', 'Nagios', 'Docker', 'Linux', 'Bash'].map((label) => ({ label, hub: 'devops' as const })),
]

// real relationships between technologies in the projects
const CROSS: [string, string][] = [
  ['FastAPI', 'Gemini'],
  ['FastAPI', 'Lambda'],
  ['Python', 'Whisper'],
  ['Terraform', 'EC2'],
  ['Docker', 'FastAPI'],
  ['Nagios', 'FastAPI'],
  ['Cognito', 'React'],
  ['Next.js', 'LangGraph.js'],
  ['SQLite', 'ChromaDB'],
  ['Ansible', 'Linux'],
]

interface Node {
  key: string
  label: string
  domain: Domain
  hub: boolean
  x: number
  y: number
  tx: number
  ty: number
  ang: number
  rad: number
  speed: number
  size: number
}

interface Props {
  active: Domain | null
  className?: string
}

export function NetworkCanvas({ active, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()
  const { theme } = useTheme()
  const activeRef = useRef<Domain | null>(active)
  const redrawRef = useRef<() => void>(() => {})

  useEffect(() => {
    activeRef.current = active
    redrawRef.current()
  }, [active])

  const edgesDef = useMemo(() => {
    const e: [string, string][] = []
    HUBS.forEach((h) => LEAVES.filter((l) => l.hub === h.id).forEach((l) => e.push([`hub:${h.id}`, l.label])))
    e.push(['hub:ai', 'hub:backend'], ['hub:backend', 'hub:cloud'], ['hub:cloud', 'hub:devops'], ['hub:devops', 'hub:ai'])
    CROSS.forEach((c) => e.push(c))
    return e
  }, [])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let running = false
    let visible = true
    let t = 0
    const pointer = { x: -999, y: -999, inside: false }
    let hover: Node | null = null
    let nodes: Node[] = []
    let colors = readColors()
    const pulses: { e: number; p: number; v: number }[] = []

    function readColors() {
      const s = getComputedStyle(document.documentElement)
      const g = (n: string) => s.getPropertyValue(n).trim()
      return {
        ai: g('--violet'),
        backend: g('--brand'),
        cloud: g('--cyan'),
        devops: g('--teal'),
        ink: g('--ink'),
        mute: g('--mute'),
        solid: g('--panel-solid'),
      }
    }

    function build() {
      const small = w < 520
      const perHub = small ? 5 : 6
      const m = Math.min(w, h)
      nodes = []
      HUBS.forEach((hub, hi) => {
        const leaves = LEAVES.filter((l) => l.hub === hub.id).slice(0, perHub)
        nodes.push({
          key: `hub:${hub.id}`,
          label: hub.label,
          domain: hub.id,
          hub: true,
          x: hub.ax * w,
          y: hub.ay * h,
          tx: hub.ax * w,
          ty: hub.ay * h,
          ang: 0,
          rad: 0,
          speed: 0,
          size: small ? 7 : 9,
        })
        leaves.forEach((l, i) => {
          const ang = (i / leaves.length) * Math.PI * 2 + hi * 0.9
          const rad = m * (small ? 0.17 : 0.19) * (0.8 + (i % 2) * 0.32)
          nodes.push({
            key: l.label,
            label: l.label,
            domain: hub.id,
            hub: false,
            x: hub.ax * w + Math.cos(ang) * rad,
            y: hub.ay * h + Math.sin(ang) * rad,
            tx: 0,
            ty: 0,
            ang,
            rad,
            speed: (0.05 + (i % 3) * 0.02) * (hi % 2 ? -1 : 1),
            size: small ? 3.2 : 4,
          })
        })
      })
    }

    const byKey = () => new Map(nodes.map((n) => [n.key, n]))

    function resize() {
      const r = canvas!.getBoundingClientRect()
      w = Math.max(220, r.width)
      h = Math.max(220, r.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.round(w * dpr)
      canvas!.height = Math.round(h * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      build()
      draw()
    }

    function step() {
      const hubsByDomain = new Map(nodes.filter((n) => n.hub).map((n) => [n.domain, n]))
      for (const n of nodes) {
        if (n.hub) {
          const hubDef = HUBS.find((x) => x.id === n.domain)!
          n.tx = hubDef.ax * w + Math.sin(t * 0.4 + hubDef.ax * 9) * 5
          n.ty = hubDef.ay * h + Math.cos(t * 0.35 + hubDef.ay * 7) * 5
        } else {
          const hub = hubsByDomain.get(n.domain)!
          const a = n.ang + t * n.speed
          n.tx = hub.x + Math.cos(a) * n.rad
          n.ty = hub.y + Math.sin(a) * n.rad
        }
        if (pointer.inside) {
          const dx = n.tx - pointer.x
          const dy = n.ty - pointer.y
          const d = Math.hypot(dx, dy)
          if (d < 120 && d > 0.1) {
            const f = ((120 - d) / 120) * 22
            n.tx += (dx / d) * f
            n.ty += (dy / d) * f
          }
        }
        n.x += (n.tx - n.x) * 0.08
        n.y += (n.ty - n.y) * 0.08
      }
      hover = null
      if (pointer.inside) {
        let best = 26
        for (const n of nodes) {
          const d = Math.hypot(n.x - pointer.x, n.y - pointer.y)
          if (d < best) {
            best = d
            hover = n
          }
        }
      }
      if (!reduce) {
        if (pulses.length < 5 && Math.random() < 0.03) {
          pulses.push({ e: Math.floor(Math.random() * edgesDef.length), p: 0, v: 0.006 + Math.random() * 0.006 })
        }
        for (let i = pulses.length - 1; i >= 0; i--) {
          pulses[i].p += pulses[i].v
          if (pulses[i].p >= 1) pulses.splice(i, 1)
        }
      }
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h)
      const map = byKey()
      const act = activeRef.current
      const dim = (d: Domain) => (act && act !== d ? 0.18 : 1)
      const col = (d: Domain) => colors[d]

      ctx!.lineWidth = 1
      edgesDef.forEach(([a, b]) => {
        const A = map.get(a)
        const B = map.get(b)
        if (!A || !B) return
        const near =
          hover && (hover === A || hover === B)
            ? 1
            : pointer.inside
              ? Math.max(0, 1 - Math.min(distToSeg(pointer.x, pointer.y, A, B), 160) / 160)
              : 0
        ctx!.globalAlpha = (0.16 + near * 0.6) * Math.min(dim(A.domain), dim(B.domain))
        const g = ctx!.createLinearGradient(A.x, A.y, B.x, B.y)
        g.addColorStop(0, col(A.domain))
        g.addColorStop(1, col(B.domain))
        ctx!.strokeStyle = g
        ctx!.beginPath()
        ctx!.moveTo(A.x, A.y)
        ctx!.lineTo(B.x, B.y)
        ctx!.stroke()
      })

      if (!reduce) {
        pulses.forEach((p) => {
          const [a, b] = edgesDef[p.e]
          const A = map.get(a)
          const B = map.get(b)
          if (!A || !B) return
          ctx!.globalAlpha = 0.9 * Math.min(dim(A.domain), dim(B.domain))
          ctx!.fillStyle = col(B.domain)
          ctx!.beginPath()
          ctx!.arc(A.x + (B.x - A.x) * p.p, A.y + (B.y - A.y) * p.p, 2, 0, Math.PI * 2)
          ctx!.fill()
        })
      }

      const small = w < 520
      for (const n of nodes) {
        const a = dim(n.domain)
        const c = col(n.domain)
        const isHover = hover === n
        const r = n.size + (isHover ? 2.5 : 0)
        if (n.hub) {
          ctx!.globalAlpha = 0.18 * a
          ctx!.fillStyle = c
          ctx!.beginPath()
          ctx!.arc(n.x, n.y, r + 9, 0, Math.PI * 2)
          ctx!.fill()
        }
        ctx!.globalAlpha = a
        ctx!.fillStyle = n.hub ? c : colors.solid
        ctx!.strokeStyle = c
        ctx!.lineWidth = 1.5
        ctx!.beginPath()
        ctx!.arc(n.x, n.y, r, 0, Math.PI * 2)
        ctx!.fill()
        if (!n.hub) ctx!.stroke()

        if (n.hub || isHover || !small) {
          ctx!.globalAlpha = (n.hub || isHover ? 1 : 0.72) * a
          ctx!.fillStyle = n.hub || isHover ? colors.ink : colors.mute
          ctx!.font = n.hub
            ? `600 ${small ? 10 : 11}px "Geist Mono Variable", ui-monospace, monospace`
            : `${isHover ? 600 : 500} ${small ? 10 : 11}px "Geist Variable", system-ui, sans-serif`
          ctx!.textAlign = 'center'
          ctx!.textBaseline = 'alphabetic'
          const ty = n.hub ? n.y - r - 12 : n.y + r + 13
          ctx!.fillText(n.label, clamp(n.x, 34, w - 34), clamp(ty, 12, h - 6))
        }
      }
      ctx!.globalAlpha = 1
    }

    function loop() {
      if (!running) return
      t += 0.016
      step()
      draw()
      raf = requestAnimationFrame(loop)
    }
    function start() {
      if (reduce || running || !visible || document.hidden) return
      running = true
      raf = requestAnimationFrame(loop)
    }
    function stop() {
      running = false
      cancelAnimationFrame(raf)
    }

    redrawRef.current = () => {
      colors = readColors()
      draw()
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
      pointer.inside = true
      if (reduce) {
        step()
        draw()
      }
    }
    const onLeave = () => {
      pointer.inside = false
      hover = null
      if (reduce) draw()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(canvas)
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVis)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerdown', onMove)
    canvas.addEventListener('pointerleave', onLeave)

    resize()
    if (reduce) {
      for (let i = 0; i < 60; i++) step() // settle into a static layout
      draw()
    } else {
      start()
    }

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      redrawRef.current = () => {}
    }
  }, [reduce, edgesDef])

  // re-read theme colours when the theme changes
  useEffect(() => {
    const id = window.setTimeout(() => redrawRef.current(), 30)
    return () => window.clearTimeout(id)
  }, [theme])

  return <canvas ref={ref} aria-hidden="true" className={`block h-full w-full touch-pan-y ${className}`} />
}

function clamp(v: number, a: number, b: number) {
  return Math.min(b, Math.max(a, v))
}
function distToSeg(px: number, py: number, a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const l2 = dx * dx + dy * dy
  const t = l2 === 0 ? 0 : clamp(((px - a.x) * dx + (py - a.y) * dy) / l2, 0, 1)
  return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy))
}
