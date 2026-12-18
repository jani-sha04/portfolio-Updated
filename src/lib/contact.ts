import { profile } from '../data/profile'

export interface ContactValues {
  name: string
  email: string
  message: string
}
export type ContactErrors = Partial<Record<keyof ContactValues, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateContact(v: ContactValues): ContactErrors {
  const e: ContactErrors = {}
  const name = v.name.trim()
  const email = v.email.trim()
  const message = v.message.trim()
  if (!name) e.name = 'Please tell me your name.'
  else if (name.length < 2) e.name = 'Name looks too short.'
  if (!email) e.email = 'Please add your email so I can reply.'
  else if (!EMAIL_RE.test(email)) e.email = 'That email address doesn’t look right.'
  if (!message) e.message = 'Write a short message.'
  else if (message.length < 10) e.message = 'Add a little more detail (at least 10 characters).'
  else if (message.length > 2000) e.message = 'Please keep it under 2000 characters.'
  return e
}

export function buildMailto(v: ContactValues): string {
  const subject = `Portfolio enquiry from ${v.name.trim()}`
  const body = `${v.message.trim()}\n\n— ${v.name.trim()}\n${v.email.trim()}`
  return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function plainMessage(v: ContactValues): string {
  return `To: ${profile.email}\nSubject: Portfolio enquiry from ${v.name.trim()}\n\n${v.message.trim()}\n\n— ${v.name.trim()}\n${v.email.trim()}`
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}
