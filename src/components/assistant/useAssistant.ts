import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { answer, GREETING, STARTERS, type AssistantAction } from '../../lib/assistant'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  actions?: AssistantAction[]
  followUps?: string[]
  /** transparent status shown under a reply, e.g. when the AI service failed and the local engine answered */
  note?: string
  via?: 'local' | 'ai'
}

const STORE = 'assistant-chat-v1'
const API = (import.meta.env.VITE_ASSISTANT_API_URL as string | undefined)?.trim()
export const LLM_ENABLED = !!API

const greeting = (): ChatMessage => ({ id: 'greeting', role: 'assistant', text: GREETING, followUps: STARTERS, via: 'local' })
const uid = () => Math.random().toString(36).slice(2, 10)
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function load(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(STORE)
    if (raw) {
      const parsed = JSON.parse(raw) as ChatMessage[]
      if (Array.isArray(parsed) && parsed.length) return parsed
    }
  } catch {
    /* ignore corrupt or unavailable storage */
  }
  return [greeting()]
}

export function useAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>(load)
  const [typing, setTyping] = useState(false)
  const reduce = useReducedMotion()
  const busy = useRef(false)

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(messages))
    } catch {
      /* ignore */
    }
  }, [messages])

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, 300)
      if (!text || busy.current) return
      busy.current = true
      const userMsg: ChatMessage = { id: uid(), role: 'user', text }
      setMessages((m) => [...m, userMsg])
      setTyping(true)

      const started = Date.now()
      const local = answer(text)
      let reply: ChatMessage = { id: uid(), role: 'assistant', text: local.text, actions: local.actions, followUps: local.followUps, via: 'local' }

      if (API) {
        try {
          const history = [...messages, userMsg]
            .filter((m) => m.id !== 'greeting')
            .slice(-8)
            .map((m) => ({ role: m.role, content: m.text }))
          const res = await fetch(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: history }),
            signal: AbortSignal.timeout(14000),
          })
          if (!res.ok) {
            const why = res.status === 429 ? 'the AI service is busy (rate limit)' : res.status === 503 ? 'the AI service isn’t configured' : 'the AI service returned an error'
            throw new Error(why)
          }
          const data = (await res.json()) as { reply?: string }
          if (!data.reply) throw new Error('the AI service returned an empty reply')
          // LLM text, with the local engine's navigation actions so the guide stays actionable
          reply = { ...reply, text: data.reply, via: 'ai' }
        } catch (e) {
          const why = e instanceof Error && !/abort|timeout|fetch/i.test(e.message) ? e.message : 'the AI service is unreachable'
          reply = { ...reply, note: `Live AI mode failed (${why}); this answer is from the local knowledge base.` }
        }
      }

      const min = reduce ? 150 : 450 + Math.min(text.length, 120) * 4
      await sleep(Math.max(0, min - (Date.now() - started)))
      setMessages((m) => [...m, reply])
      setTyping(false)
      busy.current = false
    },
    [messages, reduce],
  )

  const clear = useCallback(() => {
    setMessages([greeting()])
    setTyping(false)
    busy.current = false
  }, [])

  return { messages, typing, send, clear }
}
