import { Brain, Code2, Puzzle } from 'lucide-react'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { profile } from '../../data/profile'
import { TechMark } from '../../lib/tech'

/** The stage is designed on a 740 × 740 canvas and scaled to fit its container. */
const D = 740
const C = D / 2

const outer = ['Python', 'React', 'TypeScript', 'Docker', 'Terraform', 'FastAPI']
const inner = ['Gemini', 'SQLite', 'Git', 'Bash']

function Orbit({ names, radius, duration, reverse = false, className = '' }: { names: string[]; radius: number; duration: number; reverse?: boolean; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${reverse ? 'fx-spin-rev' : 'fx-spin'} ${className}`} style={{ '--d': `${duration}s` } as CSSProperties}>
      {names.map((n, i) => {
        const a = (360 / names.length) * i
        return (
          <div
            key={n}
            className="absolute left-1/2 top-1/2"
            style={{ transform: `rotate(${a}deg) translateX(${radius}px) rotate(${-a}deg)`, width: 0, height: 0 }}
          >
            {/* keeps the mark upright while the ring turns */}
            <div className={`${reverse ? 'fx-spin' : 'fx-spin-rev'} absolute`} style={{ '--d': `${duration}s`, left: -28, top: -28 } as CSSProperties}>
              <div className="pointer-events-auto" style={{ scale: 'var(--cs, 1)' }}>
                <div className="group/ic relative grid h-14 w-14 place-items-center rounded-2xl float-chip transition-transform duration-300 hover:scale-125" title={n}>
                  <TechMark name={n} size={26} />
                  <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--panel-solid)] px-2 py-0.5 font-mono text-[0.66rem] text-ink opacity-0 shadow transition-opacity duration-200 group-hover/ic:opacity-100">
                    {n}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Ring({ r, dash, reverse = false, duration, stroke = 'var(--line-strong)', children }: { r: number; dash?: string; reverse?: boolean; duration: number; stroke?: string; children?: ReactNode }) {
  return (
    <svg className={`pointer-events-none absolute inset-0 ${reverse ? 'fx-spin-rev' : 'fx-spin'}`} style={{ '--d': `${duration}s` } as CSSProperties} width={D} height={D} viewBox={`0 0 ${D} ${D}`} aria-hidden>
      <circle cx={C} cy={C} r={r} fill="none" stroke={stroke} strokeWidth="1.2" strokeDasharray={dash} />
      {children}
    </svg>
  )
}

/** Comet: a glowing arc with a bright head, travelling along a ring. */
function Comet({ r, len, id, color }: { r: number; len: number; id: string; color: string }) {
  const theta = len / r
  const hx = C + r * Math.cos(theta)
  const hy = C + r * Math.sin(theta)
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={color} stopOpacity="0" />
          <stop offset="1" stopColor={color} stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <circle cx={C} cy={C} r={r} fill="none" stroke={`url(#${id})`} strokeWidth="2.6" strokeLinecap="round" strokeDasharray={`${len} ${2 * Math.PI * r}`} />
      <circle cx={hx} cy={hy} r="5" fill={color} />
      <circle cx={hx} cy={hy} r="12" fill={color} opacity=".25" />
    </g>
  )
}

/**
 * The hero centrepiece: the real portrait in an arch frame, surrounded by orbit rings, revolving tech marks,
 * floating role labels, energy waves and cursor-driven depth. The hero sets --px/--py (−1…1) for parallax.
 */
export function PortraitStage() {
  const box = useRef<HTMLDivElement>(null)

  // scale the 740px design canvas to the available width
  useEffect(() => {
    const el = box.current!
    const apply = () => {
      const s = el.clientWidth / D
      el.style.setProperty('--s', String(s))
      // keep chips and marks legible when the whole stage is scaled down on small screens
      el.style.setProperty('--cs', String(Math.min(1.5, Math.max(1, 0.78 / s))))
      el.style.setProperty('--cl', String(Math.min(1.75, Math.max(1, 0.78 / s))))
      el.dataset.compact = s < 0.62 ? '1' : '0'
    }
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`)
    e.currentTarget.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`)
  }

  return (
    <div ref={box} onPointerMove={onMove} className="group relative mx-auto aspect-square w-full max-w-[46rem]" style={{ '--s': 0.5 } as CSSProperties}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: D, height: D, transform: 'scale(var(--s))' }}>
        <div className="stage-tilt absolute inset-0">
          {/* ambient glow behind everything */}
          <div aria-hidden className="lyr absolute inset-0" style={{ '--k': -8 } as CSSProperties}>
            <div className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-100" style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--violet) 40%, transparent), color-mix(in srgb, var(--brand) 22%, transparent) 45%, transparent 70%)', opacity: 0.75 }} />
          </div>

          {/* energy waves */}
          <div aria-hidden className="absolute inset-0">
            {[0, 1.9, 3.8].map((d) => (
              <span
                key={d}
                className="fx-wave absolute left-1/2 top-1/2 h-[470px] w-[470px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ '--delay': `${d}s`, border: '1.5px solid color-mix(in srgb, var(--brand) 55%, transparent)', boxShadow: '0 0 40px color-mix(in srgb, var(--violet) 35%, transparent) inset' } as CSSProperties}
              />
            ))}
          </div>

          {/* rings + light trails */}
          <div aria-hidden className="lyr absolute inset-0 transition-transform duration-700 group-hover:scale-[1.035]" style={{ '--k': -6 } as CSSProperties}>
            <Ring r={280} dash="2 11" duration={90} reverse />
            <Ring r={330} duration={34} stroke="color-mix(in srgb, var(--brand) 28%, transparent)">
              <Comet r={330} len={240} id="cm-a" color="var(--brand)" />
              <circle cx={C - 330} cy={C} r="4" fill="var(--cyan)" />
            </Ring>
            <Ring r={364} dash="1 9" duration={140} stroke="var(--line-strong)">
              <Comet r={364} len={150} id="cm-b" color="var(--violet)" />
            </Ring>
          </div>

          {/* inner orbit passes behind the portrait */}
          <div className="lyr absolute inset-0 [[data-compact='1']_&]:hidden" style={{ '--k': 8 } as CSSProperties}>
            <Orbit names={inner} radius={280} duration={55} reverse />
          </div>

          {/* portrait */}
          <div className="lyr absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ '--k': 6, width: 340, height: 436 } as CSSProperties}>
            <div className="gborder h-full w-full transition-transform duration-500 group-hover:scale-[1.03]" style={{ '--r': '170px 170px 32px 32px', borderRadius: '170px 170px 32px 32px', transform: 'translateZ(40px)', boxShadow: '0 40px 80px -30px color-mix(in srgb, var(--brand) 55%, transparent), 0 0 0 1px var(--line)' } as CSSProperties}>
              <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: 'inherit' }}>
                <img
                  src="/images/janisha-1100.jpg"
                  srcSet="/images/janisha-560.jpg 560w, /images/janisha-1100.jpg 1100w"
                  sizes="(min-width: 1024px) 340px, 60vw"
                  width={1100}
                  height={1100}
                  alt="Portrait of Chinni Janisha, smiling, wearing a black blazer over a white shirt"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                  style={{ objectPosition: '50% 22%' }}
                />
                {/* pointer-following light */}
                <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: 'radial-gradient(260px circle at var(--gx, 50%) var(--gy, 40%), rgba(255,255,255,0.28), transparent 60%)', mixBlendMode: 'soft-light' }} />
                <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3" style={{ background: 'linear-gradient(to top, rgba(8,9,13,0.55), transparent)' }} />
              </div>
            </div>
          </div>

          {/* outer orbit of technology marks revolves in front */}
          <div className="lyr absolute inset-0 pointer-events-none" style={{ '--k': 14 } as CSSProperties}>
            <Orbit names={outer} radius={330} duration={70} />
          </div>

          {/* name plate */}
          <div className="lyr absolute left-1/2 top-[562px] -translate-x-1/2" style={{ '--k': 18 } as CSSProperties}>
            <div className="float-chip rounded-2xl px-5 py-3 text-center" style={{ scale: 'var(--cs, 1)' }}>
              <p className="whitespace-nowrap text-[1.15rem] font-semibold leading-tight tracking-tight">{profile.name}</p>
              <p className="mt-0.5 whitespace-nowrap font-mono text-[0.66rem] uppercase tracking-[0.14em] text-faint">{profile.title}</p>
            </div>
          </div>

          {/* floating labels, each on its own depth + float speed */}
          <Label className="left-[6px] top-[150px]" k={26} d={6.2} delay={0} icon={<Brain size={16} />} text="AI Engineer" dx="group-hover:-translate-x-3" color="var(--violet)" origin="left center" />
          <Label className="right-[2px] top-[270px]" k={32} d={7.4} delay={1.2} icon={<Code2 size={16} />} text="Developer" dx="group-hover:translate-x-3" color="var(--brand)" origin="right center" />
          <Label className="left-[10px] top-[470px]" k={22} d={5.6} delay={0.6} icon={<Puzzle size={16} />} text="Problem Solver" dx="group-hover:-translate-x-3" color="var(--cyan)" origin="left center" />
        </div>
      </div>
    </div>
  )
}

function Label({ className, k, d, delay, icon, text, dx, color, origin }: { className: string; k: number; d: number; delay: number; icon: ReactNode; text: string; dx: string; color: string; origin: string }) {
  return (
    <div className={`lyr absolute ${className}`} style={{ '--k': k } as CSSProperties}>
      <div className={`transition-transform duration-500 ${dx}`}>
        <div className="fx-float float-chip flex items-center gap-2 rounded-full py-2 pl-2.5 pr-4 text-[0.98rem] font-medium" style={{ '--d': `${d}s`, '--delay': `${delay}s`, '--amp': '12px', scale: 'var(--cl, 1)', transformOrigin: origin } as CSSProperties}>
          <span className="grid h-7 w-7 place-items-center rounded-full" style={{ color, background: `color-mix(in srgb, ${color} 16%, transparent)` }}>
            {icon}
          </span>
          {text}
        </div>
      </div>
    </div>
  )
}
