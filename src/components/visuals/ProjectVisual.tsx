import type { VisualKind } from '../../types'

/**
 * Original illustrations for each project (no stock photos, no fake screenshots).
 * Pure SVG driven by theme variables; motion is CSS-only and disabled by prefers-reduced-motion.
 */
const mono = '"Geist Mono Variable", ui-monospace, monospace'

function Pill({ x, y, w, label, color, delay = 0, cycle = false }: { x: number; y: number; w: number; label: string; color: string; delay?: number; cycle?: boolean }) {
  return (
    <g
      data-anim={cycle ? '' : undefined}
      style={cycle ? { animation: `stamp-cycle 6s ${delay}s infinite` } : undefined}
    >
      <rect x={x} y={y} width={w} height="20" rx="10" fill="none" stroke={color} strokeWidth="1.2" />
      <text x={x + w / 2} y={y + 13.5} textAnchor="middle" fontSize="8.5" fontFamily={mono} fill={color} letterSpacing=".06em">
        {label}
      </text>
    </g>
  )
}

function Voice() {
  const bars = Array.from({ length: 21 }, (_, i) => i)
  return (
    <>
      <circle cx="44" cy="62" r="20" fill="none" stroke="var(--brand)" strokeWidth="1.4" />
      <rect x="39" y="49" width="10" height="17" rx="5" fill="var(--brand)" />
      <path d="M34 62a10 10 0 0 0 20 0M44 72v6" stroke="var(--brand)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {bars.map((i) => {
        const hgt = 12 + Math.abs(Math.sin(i * 0.9)) * 36
        return (
          <rect
            key={i}
            className="anim-wave"
            x={84 + i * 9.4}
            y={62 - hgt / 2}
            width="4"
            height={hgt}
            rx="2"
            fill={i % 3 === 0 ? 'var(--violet)' : 'var(--brand)'}
            style={{ animationDelay: `${(i % 7) * 0.12}s`, transformBox: 'fill-box' }}
            opacity={0.9}
          />
        )
      })}
      <Pill x={16} y={118} w={50} label="WHISPER" color="var(--cyan)" />
      <Pill x={80} y={118} w={42} label="RAG" color="var(--teal)" />
      <Pill x={136} y={118} w={52} label="GEMINI" color="var(--violet)" />
      <Pill x={202} y={118} w={44} label="PIPER" color="var(--brand)" />
      <path className="anim-flow" d="M66 128h14M122 128h14M188 128h14" stroke="var(--faint)" strokeWidth="1.2" />
      <rect x="16" y="152" width="230" height="30" rx="8" fill="none" stroke="var(--line)" />
      <rect x="24" y="160" width="86" height="5" rx="2.5" fill="var(--line-strong)" />
      <rect x="24" y="170" width="140" height="5" rx="2.5" fill="var(--line)" />
      <circle cx="226" cy="167" r="6" fill="none" stroke="var(--ok)" strokeWidth="1.4" />
      <path d="m223 167 2.2 2.2L229 165" stroke="var(--ok)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </>
  )
}

function Heal() {
  return (
    <>
      <rect x="16" y="14" width="52" height="40" rx="8" fill="none" stroke="var(--line-strong)" strokeWidth="1.2" />
      <rect x="23" y="22" width="38" height="6" rx="3" fill="var(--line)" />
      <rect x="23" y="33" width="38" height="6" rx="3" fill="var(--line)" />
      <circle cx="55" cy="47" r="3" fill="var(--ok)" />
      <text x="80" y="30" fontSize="9" fontFamily={mono} fill="var(--mute)">
        GET /health
      </text>
      <text x="80" y="44" fontSize="9" fontFamily={mono} fill="var(--ok)">
        200 OK → restored
      </text>
      <path d="M16 90 H112 L118 90 L124 132 L130 132 L136 90 H246" fill="none" stroke="var(--ok)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1" data-anim style={{ animation: 'heartbeat-draw 3.4s ease-in-out infinite alternate' }} />
      <rect x="116" y="84" width="22" height="56" rx="4" fill="var(--warn)" opacity=".1" />
      <text x="127" y="152" fontSize="8" fontFamily={mono} fill="var(--warn)" textAnchor="middle">
        DOWN
      </text>
      <Pill x={14} y={164} w={44} label="INFRA" color="var(--brand)" />
      <Pill x={66} y={164} w={52} label="MONITOR" color="var(--cyan)" />
      <Pill x={126} y={164} w={46} label="DETECT" color="var(--warn)" />
      <Pill x={180} y={164} w={52} label="RECOVER" color="var(--violet)" />
    </>
  )
}

function Agent() {
  const xs = [34, 90, 146, 202, 258]
  const colors = ['var(--cyan)', 'var(--brand)', 'var(--violet)', 'var(--teal)', 'var(--brand)']
  return (
    <>
      <text x="16" y="22" fontSize="9" fontFamily={mono} fill="var(--mute)">
        LangGraph · StateGraph
      </text>
      <path className="anim-flow" d={`M${xs[0]} 62H${xs[4]}`} stroke="var(--faint)" strokeWidth="1.2" />
      {xs.map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="62" r="15" fill="var(--panel-solid)" stroke={colors[i]} strokeWidth="1.6" />
          <text x={x} y="65.5" textAnchor="middle" fontSize="9" fontFamily={mono} fill={colors[i]}>
            {i + 1}
          </text>
        </g>
      ))}
      {['search', 'overview', 'finance', 'risk', 'decide'].map((l, i) => (
        <text key={l} x={xs[i]} y="94" textAnchor="middle" fontSize="7.6" fontFamily={mono} fill="var(--faint)">
          {l}
        </text>
      ))}
      <rect x="16" y="112" width="262" height="70" rx="10" fill="none" stroke="var(--line)" />
      <Pill x={30} y={128} w={64} label="INVEST" color="var(--ok)" cycle delay={0} />
      <Pill x={108} y={128} w={56} label="WATCH" color="var(--warn)" cycle delay={2} />
      <Pill x={178} y={128} w={50} label="PASS" color="var(--faint)" cycle delay={4} />
      <rect x="30" y="160" width="170" height="5" rx="2.5" fill="var(--line)" />
      <rect x="30" y="160" width="98" height="5" rx="2.5" fill="var(--grad)" opacity=".7" />
    </>
  )
}

function Cloud() {
  const blocks = [
    { x: 14, label: 'REACT', sub: 'UI', color: 'var(--cyan)' },
    { x: 80, label: 'COGNITO', sub: 'auth', color: 'var(--violet)' },
    { x: 146, label: 'LAMBDA', sub: 'API', color: 'var(--brand)' },
    { x: 212, label: 'DYNAMODB', sub: 'data', color: 'var(--teal)' },
  ]
  return (
    <>
      {blocks.map((b, i) => (
        <g key={b.label}>
          <rect x={b.x} y="52" width="58" height="50" rx="10" fill="var(--panel-solid)" stroke={b.color} strokeWidth="1.4" />
          <text x={b.x + 29} y="75" textAnchor="middle" fontSize="8.2" fontFamily={mono} fill={b.color} letterSpacing=".04em">
            {b.label}
          </text>
          <text x={b.x + 29} y="90" textAnchor="middle" fontSize="7.6" fontFamily={mono} fill="var(--faint)">
            {b.sub}
          </text>
          {i < 3 && <path className="anim-flow" d={`M${b.x + 58} 77h8`} stroke="var(--faint)" strokeWidth="1.2" />}
        </g>
      ))}
      <rect x="14" y="128" width="46" height="56" rx="6" fill="none" stroke="var(--line-strong)" />
      <rect x="21" y="137" width="32" height="4" rx="2" fill="var(--line-strong)" />
      <rect x="21" y="146" width="24" height="4" rx="2" fill="var(--line)" />
      <rect x="21" y="155" width="28" height="4" rx="2" fill="var(--line)" />
      <rect x="84" y="128" width="46" height="56" rx="6" fill="none" stroke="var(--line-strong)" />
      <rect x="91" y="137" width="32" height="4" rx="2" fill="var(--line-strong)" />
      <rect x="91" y="146" width="28" height="4" rx="2" fill="var(--line)" />
      <rect x="91" y="155" width="20" height="4" rx="2" fill="var(--line)" />
      <path className="anim-flow" d="M62 156h20" stroke="var(--brand)" strokeWidth="1.4" />
      <text x="170" y="150" fontSize="8.5" fontFamily={mono} fill="var(--mute)">
        TF-IDF · cosine
      </text>
      <text x="170" y="166" fontSize="8.5" fontFamily={mono} fill="var(--faint)">
        keyword gaps
      </text>
    </>
  )
}

export function ProjectVisual({ kind, className = '' }: { kind: VisualKind; className?: string }) {
  const body = { voice: <Voice />, heal: <Heal />, agent: <Agent />, cloud: <Cloud /> }[kind]
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-xl border border-line ${className}`}
      style={{ background: 'color-mix(in srgb, var(--canvas-2) 70%, transparent)' }}
    >
      <div className="hairline-grid absolute inset-0 opacity-70" style={{ maskImage: 'none', WebkitMaskImage: 'none', backgroundSize: '28px 28px' }} />
      <svg viewBox="0 0 294 196" className="relative block h-full w-full" preserveAspectRatio="xMidYMid meet">
        {body}
      </svg>
    </div>
  )
}
