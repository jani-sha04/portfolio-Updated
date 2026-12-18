import { CircleDashed, CircleSlash, FlaskConical, ShieldCheck } from 'lucide-react'
import type { EvidenceStatus } from '../../types'

const evidenceMeta: Record<EvidenceStatus, { label: string; color: string; Icon: typeof ShieldCheck }> = {
  tested: { label: 'Test-verified', color: 'var(--ok)', Icon: FlaskConical },
  verified: { label: 'Verified in source', color: 'var(--brand)', Icon: ShieldCheck },
  configured: { label: 'Configured · not run live', color: 'var(--warn)', Icon: CircleDashed },
  missing: { label: 'Not documented', color: 'var(--faint)', Icon: CircleSlash },
}

export function EvidenceBadge({ status, compact = false }: { status: EvidenceStatus; compact?: boolean }) {
  const m = evidenceMeta[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${compact ? 'px-2 py-0.5 text-[0.66rem]' : 'px-2.5 py-1 text-xs'}`}
      style={{ color: m.color, borderColor: `color-mix(in srgb, ${m.color} 38%, transparent)`, background: `color-mix(in srgb, ${m.color} 8%, transparent)` }}
    >
      <m.Icon size={compact ? 11 : 13} aria-hidden />
      {m.label}
    </span>
  )
}
