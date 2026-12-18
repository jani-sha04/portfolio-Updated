import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowDownToLine, ArrowUpRight, Check, Copy, Download, ExternalLink, Maximize2, MessageCircle, Minus, Moon, Send, Sun, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { type AssistantAction } from '../../lib/assistant'
import { copyText } from '../../lib/contact'
import { filterProjects, useGoTo } from '../../lib/navigation'
import { useTheme } from '../../lib/theme'
import { ASSISTANT_NAME, profile } from '../../data/profile'
import { useMedia } from '../../hooks/useMedia'
import { AssistantAvatar } from './AssistantAvatar'
import { Rich } from './rich'
import { LLM_ENABLED, useAssistant, type ChatMessage } from './useAssistant'

const TEASER_KEY = 'assistant-teaser-seen'
const actionCls =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[color-mix(in_srgb,var(--brand)_9%,transparent)] px-3 py-1.5 text-[0.8rem] font-medium text-ink transition-colors hover:border-brand hover:bg-[color-mix(in_srgb,var(--brand)_16%,transparent)]'
const chipCls =
  'inline-flex min-h-9 items-center rounded-full border border-line px-3 py-1.5 text-left text-[0.8rem] text-mute transition-colors hover:border-[var(--line-strong)] hover:bg-panel hover:text-ink'

function Typing() {
  return (
    <div className="flex items-end gap-2" role="status" aria-label="Assistant is typing">
      <AssistantAvatar size={26} className="shrink-0" />
      <div className="anim-dots flex items-center gap-1 rounded-2xl rounded-bl-md border border-line px-3.5 py-3" style={{ background: 'color-mix(in srgb, var(--ink) 4%, transparent)' }}>
        <span className="h-1.5 w-1.5 rounded-full bg-faint" />
        <span className="h-1.5 w-1.5 rounded-full bg-faint" />
        <span className="h-1.5 w-1.5 rounded-full bg-faint" />
      </div>
    </div>
  )
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [teaser, setTeaser] = useState(false)
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState(false)
  const { messages, typing, send, clear } = useAssistant()
  const { goToSection, goToProject } = useGoTo()
  const { theme, toggle } = useTheme()
  const reduce = useReducedMotion()
  const compact = useMedia('(max-width: 639px)')
  const finePointer = useMedia('(hover: hover) and (pointer: fine)')
  const scroller = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const launcherRef = useRef<HTMLButtonElement>(null)

  // one-time, dismissible teaser bubble
  useEffect(() => {
    let seen = false
    try {
      seen = !!sessionStorage.getItem(TEASER_KEY)
    } catch {
      /* ignore */
    }
    if (seen) return
    const show = window.setTimeout(() => setTeaser(true), 5000)
    const hide = window.setTimeout(() => {
      setTeaser(false)
      try {
        sessionStorage.setItem(TEASER_KEY, '1')
      } catch {
        /* ignore */
      }
    }, 14000)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [])
  // the orb notices the pointer: it leans toward it and brightens when you come near (desktop, motion allowed)
  useEffect(() => {
    if (!finePointer || reduce) return
    const el = launcherRef.current
    if (!el) return
    let raf = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const dx = e.clientX - (r.left + r.width / 2)
        const dy = e.clientY - (r.top + r.height / 2)
        const d = Math.hypot(dx, dy)
        if (d < 170 && d > 0) {
          const k = Math.min(1, (170 - d) / 170) * 7
          el.style.setProperty('--ox', `${(dx / d) * k}px`)
          el.style.setProperty('--oy', `${(dy / d) * k}px`)
          el.dataset.near = '1'
        } else if (el.dataset.near === '1') {
          el.style.setProperty('--ox', '0px')
          el.style.setProperty('--oy', '0px')
          el.dataset.near = '0'
        }
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [finePointer, reduce])

  const dismissTeaser = () => {
    setTeaser(false)
    try {
      sessionStorage.setItem(TEASER_KEY, '1')
    } catch {
      /* ignore */
    }
  }

  // keep the newest message in view
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [messages, typing, open, minimized, reduce])

  useEffect(() => {
    if (open && !minimized && finePointer) inputRef.current?.focus()
  }, [open, minimized, finePointer])

  const openChat = () => {
    setOpen(true)
    setMinimized(false)
    dismissTeaser()
  }
  const closeChat = () => {
    setOpen(false)
    setMinimized(false)
    launcherRef.current?.focus()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim() || typing) return
    void send(input)
    setInput('')
  }

  const run = async (a: AssistantAction) => {
    const stepAside = () => compact && setMinimized(true) // on phones, get out of the way so the section is visible
    switch (a.kind) {
      case 'section':
        if (a.filter) filterProjects(a.filter)
        goToSection(a.id)
        stepAside()
        break
      case 'project':
        goToProject(a.slug)
        stepAside()
        break
      case 'ask':
        void send(a.question)
        break
      case 'theme':
        toggle()
        break
      case 'copy-email': {
        const ok = await copyText(profile.email)
        setCopied(ok)
        window.setTimeout(() => setCopied(false), 2000)
        break
      }
      default:
        break
    }
  }

  const renderAction = (a: AssistantAction, i: number): ReactNode => {
    const key = `${a.kind}-${i}`
    if (a.kind === 'resume')
      return (
        <a key={key} href={profile.resumeUrl} download={profile.resumeFileName} className={actionCls}>
          <Download size={14} aria-hidden /> {a.label}
        </a>
      )
    if (a.kind === 'link')
      return (
        <a key={key} href={a.href} {...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={actionCls}>
          {a.external ? <ExternalLink size={14} aria-hidden /> : <ArrowUpRight size={14} aria-hidden />} {a.label}
        </a>
      )
    const icon =
      a.kind === 'section' ? <ArrowDownToLine size={14} aria-hidden /> : a.kind === 'project' ? <ArrowUpRight size={14} aria-hidden /> : a.kind === 'copy-email' ? (copied ? <Check size={14} className="text-ok" aria-hidden /> : <Copy size={14} aria-hidden />) : a.kind === 'theme' ? (theme === 'dark' ? <Sun size={14} aria-hidden /> : <Moon size={14} aria-hidden />) : <MessageCircle size={14} aria-hidden />
    const label = a.kind === 'copy-email' && copied ? 'Copied!' : a.label ?? (a.kind === 'ask' ? a.question : '')
    return (
      <button key={key} type="button" onClick={() => void run(a)} className={actionCls}>
        {icon} {label}
      </button>
    )
  }

  const lastAssistantId = [...messages].reverse().find((m) => m.role === 'assistant')?.id

  const bubble = (m: ChatMessage) => {
    const mine = m.role === 'user'
    const showChips = !mine && m.id === lastAssistantId && !typing && !!m.followUps?.length
    return (
      <li key={m.id} className={`flex flex-col gap-2 ${mine ? 'items-end' : 'items-start'}`}>
        <div className={`flex max-w-[92%] items-end gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
          {!mine && <AssistantAvatar size={26} className="shrink-0" />}
          <div
            className={`rounded-2xl px-3.5 py-2.5 text-[0.9rem] leading-relaxed ${
              mine ? 'rounded-br-md bg-brand text-[var(--brand-ink)]' : 'rounded-bl-md border border-line text-mute'
            }`}
            style={mine ? undefined : { background: 'color-mix(in srgb, var(--ink) 4%, transparent)' }}
          >
            {mine ? m.text : <Rich text={m.text} />}
          </div>
        </div>
        {!mine && m.via === 'ai' && <p className="ml-9 font-mono text-[0.65rem] text-faint">AI-generated · may be imperfect</p>}
        {!mine && m.note && (
          <p className="ml-9 max-w-[88%] text-[0.72rem] leading-snug text-[var(--warn)]" role="note">
            {m.note}
          </p>
        )}
        {!mine && !!m.actions?.length && <div className="ml-9 flex flex-wrap gap-1.5">{m.actions.map(renderAction)}</div>}
        {showChips && (
          <div className="ml-9 flex flex-wrap gap-1.5" role="group" aria-label="Suggested questions">
            {m.followUps!.slice(0, m.id === 'greeting' ? 5 : 3).map((q) => (
              <button key={q} type="button" className={chipCls} onClick={() => void send(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
      </li>
    )
  }

  return (
    <>
      {/* launcher */}
      <div className={`fixed bottom-4 right-4 z-[60] flex items-end gap-3 sm:bottom-6 sm:right-6 ${open && compact ? 'hidden' : ''}`}>
        <AnimatePresence>
          {teaser && !open && (
            <motion.div
              initial={reduce ? false : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="glass relative mb-1.5 hidden max-w-[15rem] rounded-2xl rounded-br-md border border-line py-2.5 pl-3.5 pr-9 text-[0.82rem] shadow-lg sm:block"
              style={{ boxShadow: 'var(--shadow-pop)' }}
            >
              <button type="button" onClick={openChat} className="text-left text-ink">
                Hey! Want a quick tour of Janisha’s work?
              </button>
              <button type="button" aria-label="Dismiss tip" onClick={dismissTeaser} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full text-faint hover:text-ink">
                <X size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          ref={launcherRef}
          type="button"
          onClick={() => (open ? closeChat() : openChat())}
          aria-label={open ? `Close ${ASSISTANT_NAME}` : `Open ${ASSISTANT_NAME}`}
          aria-expanded={open}
          aria-controls="assistant-panel"
          data-near="0"
          className="orb-wrap group relative grid h-[3.75rem] w-[3.75rem] shrink-0 place-items-center rounded-full transition-transform active:scale-90"
          style={{ translate: 'var(--ox, 0px) var(--oy, 0px)', transition: 'translate 0.25s ease-out, transform 0.2s ease' }}
        >
          <span className="orb-bob grid place-items-center">
            <AssistantAvatar size={54} animated />
          </span>
          {/* opening burst */}
          <AnimatePresence>
            {open && !reduce && (
              <motion.span
                key="burst"
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-brand"
                initial={{ scale: 0.8, opacity: 0.9 }}
                animate={{ scale: 3.2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
            )}
          </AnimatePresence>
          {!open && <span aria-hidden className="absolute right-0 top-0.5 h-3 w-3 rounded-full border-2 border-[var(--canvas)] bg-ok" />}
        </button>
      </div>

      {/* panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            ref={panelRef}
            id="assistant-panel"
            role="dialog"
            aria-label={ASSISTANT_NAME}
            onKeyDown={(e) => e.key === 'Escape' && closeChat()}
            initial={reduce ? false : { opacity: 0, scale: 0.86, clipPath: 'circle(0px at calc(100% - 1.75rem) calc(100% + 2.75rem))' }}
            animate={{ opacity: 1, scale: 1, clipPath: 'circle(1500px at calc(100% - 1.75rem) calc(100% + 2.75rem))' }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.94, clipPath: 'circle(0px at calc(100% - 1.75rem) calc(100% + 2.75rem))', transition: { duration: 0.22, ease: 'easeIn' } }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-x-3 bottom-3 z-[70] flex origin-bottom-right flex-col overflow-hidden rounded-[1.25rem] border border-[var(--line-strong)] sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[24.5rem] ${
              minimized ? '' : 'h-[min(40rem,calc(100dvh-1.5rem))] sm:h-[min(36rem,calc(100dvh-8.5rem))]'
            }`}
            style={{ background: 'var(--panel-solid)', boxShadow: 'var(--shadow-pop)' }}
          >
            {/* header */}
            <div className="flex items-center gap-2 border-b border-line px-3 py-3 sm:gap-3 sm:px-3.5" style={{ background: 'color-mix(in srgb, var(--brand) 5%, transparent)' }}>
              <AssistantAvatar size={36} className="shrink-0" />
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-[0.95rem] font-semibold leading-tight">{ASSISTANT_NAME}</h2>
                <p className="flex items-center gap-1.5 truncate text-[0.72rem] text-faint">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-ok" aria-hidden />
                  <span className="truncate">{LLM_ENABLED ? 'AI + portfolio knowledge' : 'Knows her portfolio'}</span>
                </p>
              </div>
              <button type="button" onClick={clear} aria-label="Clear chat" title="Clear chat" className="grid h-9 w-9 place-items-center rounded-lg text-faint transition-colors hover:bg-panel hover:text-ink">
                <Trash2 size={16} />
              </button>
              <button type="button" onClick={() => setMinimized((v) => !v)} aria-label={minimized ? 'Expand chat' : 'Minimize chat'} title={minimized ? 'Expand' : 'Minimize'} className="grid h-9 w-9 place-items-center rounded-lg text-faint transition-colors hover:bg-panel hover:text-ink">
                {minimized ? <Maximize2 size={15} /> : <Minus size={17} />}
              </button>
              <button type="button" onClick={closeChat} aria-label="Close chat" title="Close" className="grid h-9 w-9 place-items-center rounded-lg text-faint transition-colors hover:bg-panel hover:text-ink">
                <X size={17} />
              </button>
            </div>

            {!minimized && (
              <>
                <div ref={scroller} className="scrollbar-thin flex-1 overflow-y-auto overscroll-contain px-3.5 py-4">
                  <div role="log" aria-live="polite" aria-label="Conversation">
                    <ul className="flex flex-col gap-4">{messages.map(bubble)}</ul>
                  </div>
                  {typing && (
                    <div className="mt-4">
                      <Typing />
                    </div>
                  )}
                </div>

                <form onSubmit={submit} className="flex items-center gap-2 border-t border-line p-3">
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    maxLength={300}
                    aria-label="Ask a question about Janisha"
                    placeholder="Ask about projects, skills, contact…"
                    enterKeyHint="send"
                    autoComplete="off"
                    className="min-h-11 flex-1 rounded-xl border border-line bg-[color-mix(in_srgb,var(--ink)_3%,transparent)] px-3.5 text-[16px] text-ink placeholder:text-faint focus:border-brand focus:outline-none sm:text-[0.9rem]"
                  />
                  <button type="submit" disabled={!input.trim() || typing} aria-label="Send message" className="btn btn-primary !h-11 !min-h-0 !w-11 !p-0">
                    <Send size={16} />
                  </button>
                </form>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
