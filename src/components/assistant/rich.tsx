import type { ReactNode } from 'react'

/** Minimal, safe formatter: **bold**, `code` and "• " bullets. No HTML is ever injected. */
function inline(line: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('**')) out.push(<strong key={`${keyBase}-${i++}`} className="font-semibold text-ink">{tok.slice(2, -2)}</strong>)
    else out.push(<code key={`${keyBase}-${i++}`} className="rounded bg-[color-mix(in_srgb,var(--ink)_8%,transparent)] px-1 py-0.5 font-mono text-[0.82em]">{tok.slice(1, -1)}</code>)
    last = m.index + tok.length
  }
  if (last < line.length) out.push(line.slice(last))
  return out
}

export function Rich({ text }: { text: string }) {
  const lines = text.split('\n')
  return (
    <>
      {lines.map((l, i) => {
        if (l.startsWith('• ')) {
          return (
            <span key={i} className="mt-1 flex gap-2">
              <span aria-hidden className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-brand" />
              <span>{inline(l.slice(2), `l${i}`)}</span>
            </span>
          )
        }
        if (!l.trim()) return <span key={i} className="block h-2" />
        return (
          <span key={i} className="block">
            {inline(l, `l${i}`)}
          </span>
        )
      })}
    </>
  )
}
