import type { CSSProperties } from 'react'

/**
 * The assistant's companion: a glass orb with a flowing gradient core and orbiting particles.
 * `animated` adds the idle pulse, core flow and orbit (CSS only; all disabled under reduced motion).
 * Small instances (chat bubbles) are static.
 */
export function AssistantAvatar({ size = 40, className = '', animated = false }: { size?: number; className?: string; animated?: boolean }) {
  const s = { '--s': `${size}px` } as CSSProperties
  return (
    <span aria-hidden className={`orb ${className}`} style={s}>
      {animated && <span className="orb-halo" />}
      <span className="orb-shell">
        <span className="orb-core" style={animated ? undefined : { animation: 'none' }} />
        <span className="orb-glint" />
      </span>
      {animated && (
        <span className="orb-orbit fx-spin" style={{ '--d': '7s' } as CSSProperties}>
          <span className="orb-p" style={{ '--a': '0deg', '--r': 0.68, '--c': 'var(--cyan)' } as CSSProperties} />
          <span className="orb-p" style={{ '--a': '130deg', '--r': 0.74, '--c': 'var(--violet)' } as CSSProperties} />
          <span className="orb-p" style={{ '--a': '250deg', '--r': 0.64, '--c': 'var(--brand)' } as CSSProperties} />
        </span>
      )}
    </span>
  )
}
