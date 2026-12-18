import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

export interface TermLine {
  cmd?: string
  out?: string
}

/** Animated terminal: commands type out once when scrolled into view; outputs follow. Shows everything at once under reduced motion. */
export function Terminal({ lines, title = 'janisha@portfolio ~', className = '' }: { lines: TermLine[]; title?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const reduce = useReducedMotion()
  const [step, setStep] = useState({ line: 0, chars: 0 })

  useEffect(() => {
    if (reduce || !inView) return
    let cancelled = false
    let t = 0
    const run = (line: number, chars: number) => {
      if (cancelled || line >= lines.length) return
      const cmd = lines[line].cmd
      if (cmd && chars < cmd.length) {
        setStep({ line, chars: chars + 1 })
        t = window.setTimeout(() => run(line, chars + 1), 26)
      } else {
        setStep({ line, chars: cmd ? cmd.length : 0 })
        t = window.setTimeout(() => {
          setStep({ line: line + 1, chars: 0 })
          run(line + 1, 0)
        }, cmd ? 380 : 140)
      }
    }
    run(0, 0)
    return () => {
      cancelled = true
      window.clearTimeout(t)
    }
  }, [inView, reduce, lines])

  const done = reduce || step.line >= lines.length
  return (
    <div ref={ref} className={`gborder overflow-hidden ${className}`} style={{ '--r': '1.1rem', borderRadius: '1.1rem', background: 'var(--panel-solid)', boxShadow: 'var(--shadow-pop)' } as React.CSSProperties}>
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5" aria-hidden>
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 truncate font-mono text-[0.72rem] text-faint">{title}</span>
      </div>
      {/* screen-reader copy of the full content */}
      <pre className="sr-only">{lines.map((l) => [l.cmd && `$ ${l.cmd}`, l.out].filter(Boolean).join('\n')).join('\n')}</pre>
      <div aria-hidden className="min-h-[15.5rem] space-y-1 p-4 font-mono text-[0.78rem] leading-relaxed sm:text-[0.82rem]">
        {lines.map((l, i) => {
          if (!reduce && i > step.line) return null
          const full = reduce || i < step.line
          const typed = full ? l.cmd : l.cmd?.slice(0, step.chars)
          const typingHere = !full && l.cmd !== undefined
          return (
            <div key={i}>
              {l.cmd !== undefined && (
                <p className="text-ink">
                  <span className="text-brand">$ </span>
                  {typed}
                  {typingHere && <span className="anim-blink ml-px inline-block h-[1em] w-[7px] translate-y-[2px] bg-brand" />}
                </p>
              )}
              {l.out !== undefined && full && <p className="whitespace-pre-wrap text-mute">{l.out}</p>}
            </div>
          )
        })}
        {done && (
          <p className="text-ink">
            <span className="text-brand">$ </span>
            <span className="anim-blink inline-block h-[1em] w-[7px] translate-y-[2px] bg-brand" />
          </p>
        )}
      </div>
    </div>
  )
}
