import { AlertCircle, ArrowUpRight, Check, CheckCircle2, Copy, Loader2, Mail, Send } from 'lucide-react'
import { useId, useRef, useState, type FormEvent } from 'react'
import { profile } from '../../data/profile'
import { buildMailto, copyText, plainMessage, validateContact, type ContactErrors, type ContactValues } from '../../lib/contact'
import { Magnetic } from '../fx/Magnetic'
import { Reveal } from '../ui/Reveal'
import { SplitWords } from '../ui/SplitWords'
import { GithubIcon, LinkedinIcon } from '../ui/icons'

type Status = 'idle' | 'sending' | 'sent' | 'draft' | 'error'
const ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim()

export function CopyEmailButton({ className = '' }: { className?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const timer = useRef<number>(0)
  return (
    <>
      <button
        type="button"
        className={`btn ${className}`}
        onClick={async () => {
          const ok = await copyText(profile.email)
          setState(ok ? 'ok' : 'fail')
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => setState('idle'), 2200)
        }}
      >
        {state === 'ok' ? <Check size={16} aria-hidden className="text-ok" /> : <Copy size={16} aria-hidden />}
        {state === 'ok' ? 'Copied' : state === 'fail' ? 'Copy failed, select manually' : 'Copy email'}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {state === 'ok' ? 'Email address copied to clipboard' : state === 'fail' ? 'Could not copy the email address' : ''}
      </span>
    </>
  )
}

function Field({
  label,
  error,
  children,
  id,
}: {
  label: string
  error?: string
  children: (p: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => React.ReactNode
  id: string
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-err` : undefined })}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 flex items-center gap-1.5 text-[0.82rem] text-[var(--warn)]" role="alert">
          <AlertCircle size={14} aria-hidden /> {error}
        </p>
      )}
    </div>
  )
}

const inputCls =
  'w-full rounded-xl border border-line bg-[color-mix(in_srgb,var(--ink)_3%,transparent)] px-3.5 py-3 text-[0.95rem] text-ink placeholder:text-faint transition-colors focus:border-brand focus:outline-none aria-[invalid=true]:border-[var(--warn)]'

function ContactForm() {
  const uid = useId()
  const [values, setValues] = useState<ContactValues>({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [errMsg, setErrMsg] = useState('')
  const [copied, setCopied] = useState(false)

  const set = (k: keyof ContactValues) => (e: { target: { value: string } }) => {
    const next = { ...values, [k]: e.target.value }
    setValues(next)
    if (errors[k]) setErrors((p) => ({ ...p, [k]: validateContact(next)[k] }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const v = validateContact(values)
    setErrors(v)
    if (Object.keys(v).length) {
      setStatus('idle')
      const first = (['name', 'email', 'message'] as const).find((k) => v[k])
      if (first) document.getElementById(`${uid}-${first}`)?.focus()
      return
    }

    if (ENDPOINT) {
      setStatus('sending')
      try {
        const res = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() }),
        })
        if (!res.ok) throw new Error(res.status === 429 ? 'Too many messages right now. Please try again in a few minutes.' : `The form service returned an error (${res.status}).`)
        setStatus('sent')
        setValues({ name: '', email: '', message: '' })
      } catch (err) {
        setErrMsg(err instanceof Error ? err.message : 'Network error.')
        setStatus('error')
      }
      return
    }

    // No form service configured: be transparent and hand the message to the visitor's email app.
    setStatus('draft')
    window.location.href = buildMailto(values)
  }

  if (status === 'sent') {
    return (
      <div role="status" className="flex h-full min-h-[18rem] flex-col items-center justify-center text-center">
        <CheckCircle2 size={38} className="text-ok" aria-hidden />
        <h3 className="mt-4 text-xl font-semibold">Message sent</h3>
        <p className="mt-2 max-w-xs text-sm text-mute">Thanks for reaching out. I’ll reply to the email address you provided.</p>
        <button type="button" className="btn mt-6" onClick={() => setStatus('idle')}>
          Send another
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4" aria-describedby={`${uid}-note`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${uid}-name`} label="Your name" error={errors.name}>
          {(p) => <input {...p} name="name" autoComplete="name" value={values.name} onChange={set('name')} className={inputCls} placeholder="Ada Lovelace" />}
        </Field>
        <Field id={`${uid}-email`} label="Your email" error={errors.email}>
          {(p) => <input {...p} name="email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={set('email')} className={inputCls} placeholder="you@company.com" />}
        </Field>
      </div>
      <Field id={`${uid}-message`} label="Message" error={errors.message}>
        {(p) => <textarea {...p} name="message" rows={5} value={values.message} onChange={set('message')} className={`${inputCls} resize-y`} placeholder="Tell me about the idea or role…" />}
      </Field>

      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={status === 'sending'}>
        {status === 'sending' ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden />}
        {status === 'sending' ? 'Sending…' : ENDPOINT ? 'Send message' : 'Compose email'}
      </button>

      <p id={`${uid}-note`} className="text-[0.8rem] leading-relaxed text-faint">
        {ENDPOINT
          ? 'Your message is sent through a form service and delivered to my inbox.'
          : 'This form opens your email app with the message pre-filled; nothing is sent until you press send there.'}
      </p>

      {status === 'draft' && (
        <div role="status" className="rounded-xl border border-line p-4 text-sm" style={{ background: 'color-mix(in srgb, var(--brand) 6%, transparent)' }}>
          <p className="font-medium text-ink">Your email draft should be opening.</p>
          <p className="mt-1 text-mute">
            If nothing opened (no mail app is set up), copy the message and send it to{' '}
            <a className="font-medium text-brand underline-offset-2 hover:underline" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            .
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn !min-h-10 text-[0.85rem]"
              onClick={async () => {
                setCopied(await copyText(plainMessage(values)))
                window.setTimeout(() => setCopied(false), 2200)
              }}
            >
              {copied ? <Check size={15} className="text-ok" aria-hidden /> : <Copy size={15} aria-hidden />} {copied ? 'Copied' : 'Copy message'}
            </button>
            <a className="btn !min-h-10 text-[0.85rem]" href={buildMailto(values)}>
              <Mail size={15} aria-hidden /> Open email again
            </a>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div role="alert" className="rounded-xl border p-4 text-sm" style={{ borderColor: 'color-mix(in srgb, var(--warn) 45%, transparent)', background: 'color-mix(in srgb, var(--warn) 8%, transparent)' }}>
          <p className="flex items-center gap-2 font-medium text-ink">
            <AlertCircle size={16} className="text-[var(--warn)]" aria-hidden /> Your message wasn’t sent
          </p>
          <p className="mt-1 text-mute">
            {errMsg} You can email me directly at{' '}
            <a className="font-medium text-brand hover:underline" href={buildMailto(values)}>
              {profile.email}
            </a>
            .
          </p>
        </div>
      )}
    </form>
  )
}

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="section overflow-hidden">
      <div aria-hidden className="circuit pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[34rem] w-[54rem] -translate-x-1/2 rounded-full blur-3xl" style={{ background: 'var(--glow-a)' }} />
      <div className="container-x">
        <div className="mb-3 flex items-center gap-3">
          <p className="eyebrow">06 · Contact</p>
          <span aria-hidden className="h-px w-16 bg-[var(--line-strong)] sm:w-24" />
        </div>
        <SplitWords
          as="h2"
          id="contact-title"
          text="Have an interesting idea? Let’s build something meaningful."
          gradientFrom={4}
          className="display max-w-5xl text-[clamp(2.3rem,6.4vw,5.4rem)]"
        />

        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <Reveal kind="left">
            <p className="max-w-md text-[1.05rem] leading-relaxed text-mute">
              I’m always happy to talk about AI applications, backend and cloud projects, or engineering roles. Write to me and I’ll reply.
            </p>

            <a href={`mailto:${profile.email}`} data-cursor="project" data-cursor-label="Write" className="ulink mt-8 block break-all text-[clamp(1.2rem,3vw,1.9rem)] font-semibold tracking-tight text-ink">
              {profile.email}
            </a>

            <ul className="mt-8 flex flex-wrap items-center gap-3">
              <li className="flex flex-wrap items-center gap-2">
                <Magnetic>
                  <a href={`mailto:${profile.email}`} className="btn btn-primary">
                    <Mail size={16} aria-hidden /> Email me
                  </a>
                </Magnetic>
                <CopyEmailButton />
              </li>
              <li className="flex flex-wrap gap-2">
                <Magnetic>
                  <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn">
                    <GithubIcon size={16} /> GitHub <ArrowUpRight size={14} aria-hidden />
                  </a>
                </Magnetic>
                <Magnetic>
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn">
                    <LinkedinIcon size={16} /> LinkedIn <ArrowUpRight size={14} aria-hidden />
                  </a>
                </Magnetic>
              </li>
            </ul>
          </Reveal>

          <Reveal kind="right" delay={0.1}>
            <div className="gborder spot p-5 sm:p-8" style={{ '--r': '1.6rem', borderRadius: '1.6rem', background: 'var(--panel-solid)', boxShadow: 'var(--shadow-pop)' } as React.CSSProperties}>
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
