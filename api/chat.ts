/**
 * Optional serverless route for LLM-backed answers (Vercel Function).
 * The site works fully without it: the local knowledge engine answers every portfolio question.
 *
 * Env (server-side only, never VITE_-prefixed):
 *   ANTHROPIC_API_KEY  required to enable this route
 *   ASSISTANT_MODEL    optional, default "claude-haiku-5-5"
 *
 * The system prompt is generated from the site's own data by scripts/generate-knowledge.mjs.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const MODEL = process.env.ASSISTANT_MODEL || 'claude-haiku-5-5'
const MAX_MESSAGES = 8
const MAX_CHARS = 500
const WINDOW_MS = 60_000
const MAX_PER_WINDOW = 12

// Best-effort per-instance rate limit. For stronger limits use a shared store (e.g. Upstash/Vercel KV).
const hits = new Map<string, { n: number; t: number }>()

let systemPrompt: string | null = null
function getSystemPrompt() {
  if (!systemPrompt) systemPrompt = readFileSync(join(process.cwd(), 'api', '_knowledge.txt'), 'utf8')
  return systemPrompt
}

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra } })

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return json({ error: 'not_configured' }, 503)

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const now = Date.now()
  const rec = hits.get(ip)
  if (!rec || now - rec.t > WINDOW_MS) hits.set(ip, { n: 1, t: now })
  else if (++rec.n > MAX_PER_WINDOW) return json({ error: 'rate_limited' }, 429, { 'Retry-After': '30' })

  let body: { messages?: { role?: string; content?: string }[] }
  try {
    body = await request.json()
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const raw = Array.isArray(body.messages) ? body.messages : []
  const messages = raw
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content!.slice(0, MAX_CHARS) }))
  while (messages.length && messages[0].role !== 'user') messages.shift()
  if (!messages.length || messages[messages.length - 1].role !== 'user') return json({ error: 'bad_request' }, 400)

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 320, system: getSystemPrompt(), messages }),
      signal: AbortSignal.timeout(12_000),
    })
    if (res.status === 429) return json({ error: 'upstream_rate_limited' }, 429, { 'Retry-After': '30' })
    if (!res.ok) return json({ error: 'upstream_error', status: res.status }, 502)
    const data = (await res.json()) as { content?: { type: string; text?: string }[] }
    const reply = data.content?.filter((c) => c.type === 'text').map((c) => c.text).join('').trim()
    if (!reply) return json({ error: 'empty_reply' }, 502)
    return json({ reply })
  } catch {
    return json({ error: 'upstream_unreachable' }, 504)
  }
}

export function GET() {
  return json({ error: 'method_not_allowed' }, 405, { Allow: 'POST' })
}
