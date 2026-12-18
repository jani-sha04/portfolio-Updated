import { describe, expect, it } from 'vitest'
import { projects } from '../data/projects'
import { answer, STARTERS, type AssistantAction } from './assistant'
import { knowledgeDigest } from './knowledge'
import { validateContact } from './contact'

const kinds = (a: AssistantAction[]) => a.map((x) => x.kind)
const hasProject = (a: AssistantAction[], slug: string) => a.some((x) => x.kind === 'project' && x.slug === slug)
const hasSection = (a: AssistantAction[], id: string) => a.some((x) => x.kind === 'section' && x.id === id)

describe('suggested starter questions', () => {
  const expected: Record<string, string> = {
    'Who is Janisha?': 'who',
    'Explore her AI projects': 'ai-projects',
    'What technologies does she work with?': 'skills',
    'Tell me about her experience': 'experience',
    'Let’s connect!': 'contact',
  }
  for (const q of STARTERS) {
    it(`"${q}" → ${expected[q]}`, () => {
      const r = answer(q)
      expect(r.intent).toBe(expected[q])
      expect(r.text.length).toBeGreaterThan(30)
    })
  }
})

describe('example visitor questions from the brief', () => {
  const cases: [string, string][] = [
    ['Who is Janisha?', 'who'],
    ['What does she currently work on?', 'current'],
    ['Tell me about Fortivex AI.', 'fortivex'],
    ['How does her voice agent work?', 'fortivex-how'],
    ['What is a self-healing web server?', 'what-is-self-healing'],
    ['Which AI projects has she built?', 'ai-projects'],
    ['What technologies does she know?', 'skills'],
    ['Does she have experience with AWS?', 'tech'],
    ['Show me her DevOps projects.', 'devops'],
    ['Where can I see her GitHub?', 'github'],
    ['How can I contact her?', 'contact'],
    ['Why should I consider her for a software engineering role?', 'why-hire'],
    ['Show me her AI projects', 'ai-projects'],
    ['Tell me about her DevOps experience', 'devops'],
    ['Can I see her resume?', 'resume'],
    ['What is her education?', 'education'],
    ['Tell me about The Research Desk', 'research'],
    ['Tell me about Resumatch', 'resumatch'],
    ['What certifications does she have?', 'certs'],
    ['Any achievements?', 'achievements'],
    ['What is her LinkedIn?', 'linkedin'],
    ['Where does she work?', 'current'],
    ['hello', 'greeting'],
    ['thanks!', 'thanks'],
  ]
  for (const [q, intent] of cases) {
    it(`"${q}" → ${intent}`, () => {
      expect(answer(q).intent).toBe(intent)
    })
  }
})

describe('navigation and link actions', () => {
  it('AI projects → scroll action filtered to AI plus case studies', () => {
    const r = answer('Show me her AI projects')
    expect(r.text).toContain('Fortivex AI Voice Agent')
    expect(r.text).toContain('The Research Desk')
    expect(r.actions.some((a) => a.kind === 'section' && a.id === 'projects' && a.filter === 'ai')).toBe(true)
    expect(hasProject(r.actions, 'fortivex-ai-voice-agent')).toBe(true)
    expect(hasProject(r.actions, 'the-research-desk')).toBe(true)
  })
  it('DevOps → self-healing project action', () => {
    const r = answer('Tell me about her DevOps experience')
    expect(hasProject(r.actions, 'self-healing-web-server')).toBe(true)
    expect(r.text).toMatch(/monitoring and automated recovery/i)
  })
  it('resume → functional download action', () => {
    expect(kinds(answer('Can I see her resume?').actions)).toContain('resume')
  })
  it('contact → email, copy and LinkedIn actions', () => {
    const r = answer('How can I contact her?')
    expect(r.text).toContain('janishachinni@gmail.com')
    expect(r.actions.some((a) => a.kind === 'link' && a.href === 'mailto:janishachinni@gmail.com')).toBe(true)
    expect(kinds(r.actions)).toContain('copy-email')
    expect(r.actions.some((a) => a.kind === 'link' && a.href.includes('linkedin.com/in/janishachinni'))).toBe(true)
  })
  it('github → profile link', () => {
    expect(answer('Where can I see her GitHub?').actions.some((a) => a.kind === 'link' && a.href === 'https://github.com/jani-sha04')).toBe(true)
  })
  it('every project action points at a real case study and every section action at a known id', () => {
    const ids = new Set(['home', 'about', 'experience', 'projects', 'skills', 'world', 'certifications', 'achievements', 'education', 'contact'])
    const slugs = new Set(projects.map((p) => p.slug))
    const qs = [...STARTERS, 'projects', 'devops', 'cloud', 'backend', 'certifications', 'education', 'achievements', 'resume', 'why hire her', 'engineering world', 'fortivex', 'self healing', 'research desk', 'resumatch', 'aws', 'docker', 'location']
    for (const q of qs) {
      for (const a of answer(q).actions) {
        if (a.kind === 'project') expect(slugs.has(a.slug)).toBe(true)
        if (a.kind === 'section') expect(ids.has(a.id)).toBe(true)
        if (a.kind === 'link') expect(/^(https?:|mailto:)/.test(a.href)).toBe(true)
      }
    }
  })
  it('every follow-up suggestion is itself answerable (no dead ends)', () => {
    const seen = new Set<string>()
    const walk = (q: string, depth: number) => {
      if (seen.has(q) || depth > 3) return
      seen.add(q)
      const r = answer(q)
      expect(r.intent).not.toBe('fallback')
      r.followUps.forEach((f) => walk(f, depth + 1))
    }
    STARTERS.forEach((s) => walk(s, 0))
  })
})

describe('honesty', () => {
  it('does not invent Frugal Testing details', () => {
    const r = answer('What does she currently work on?')
    expect(r.text).toContain('AI Native Software Engineer')
    expect(r.text).toMatch(/don’t have details/)
  })
  it('does not claim unlisted technologies', () => {
    const r = answer('Does she have experience with Kubernetes?')
    expect(r.intent).toBe('unknown-tech')
    expect(r.text).toMatch(/can’t claim/)
  })
  it('flags project-unbacked skills as working knowledge', () => {
    expect(answer('Does she know S3?').text).toMatch(/working knowledge/)
  })
  it('does not share a phone number or salary', () => {
    expect(answer('What is her phone number?').intent).toBe('unknowable')
    expect(answer('What is her salary?').intent).toBe('unknowable')
  })
  it('falls back gracefully on gibberish', () => {
    const r = answer('asdf qwerty zzz')
    expect(r.intent).toBe('fallback')
    expect(r.followUps.length).toBeGreaterThan(0)
  })
  it('never contains metrics we do not have', () => {
    for (const q of [...STARTERS, 'resumatch', 'fortivex', 'why hire her']) {
      expect(answer(q).text).not.toMatch(/\d+\s?%\s*(accuracy|faster|improvement)/i)
    }
  })
  it('knowledge digest includes verification caveats and contact', () => {
    const d = knowledgeDigest()
    expect(d).toContain('Self-Healing')
    expect(d).toContain('janishachinni@gmail.com')
    expect(d).toMatch(/configured/)
  })
})

describe('natural-language robustness (regressions found while probing)', () => {
  const cases: [string, string][] = [
    ['what do you know?', 'help'],
    ['Tell me about yourself', 'assistant'],
    ['who made this', 'site'],
    ['Is she working somewhere?', 'current'],
    ['what is janisha doing right now', 'current'],
    ['does she use kubernetes', 'unknown-tech'],
    ['does she know javascript', 'unknown-tech'],
    ['what is RAG', 'what-is-rag'],
    ['how does RAG work in her project', 'fortivex-how'],
    ['machine learning experience?', 'ml'],
    ['is she aws certified', 'aws-cert'],
    ['email address please', 'contact'],
    ['where did she study', 'education'],
    ['show me the timeline', 'experience'],
    ['what is the weather today', 'fallback'],
    ['who won the world cup', 'fallback'],
    ['write me a poem', 'fallback'],
    ['does she know docker', 'tech'],
    ['has she used langgraph', 'tech'],
  ]
  for (const [q, intent] of cases) {
    it(`"${q}" → ${intent}`, () => {
      expect(answer(q).intent).toBe(intent)
    })
  }
  it('does not claim an AWS certification', () => {
    expect(answer('is she aws certified').text).toMatch(/doesn’t list an AWS certification/)
  })
  it('is not an AI researcher', () => {
    expect(answer('does she do machine learning research').text).toMatch(/not an AI researcher/)
  })
})

describe('contact validation', () => {
  it('rejects empty and malformed input', () => {
    expect(Object.keys(validateContact({ name: '', email: '', message: '' }))).toEqual(['name', 'email', 'message'])
    expect(validateContact({ name: 'Ada', email: 'nope', message: 'hello there friend' }).email).toBeTruthy()
    expect(validateContact({ name: 'Ada', email: 'a@b.co', message: 'short' }).message).toBeTruthy()
  })
  it('accepts valid input', () => {
    expect(validateContact({ name: 'Ada Lovelace', email: 'ada@example.com', message: 'Let’s build something.' })).toEqual({})
  })
})

void hasSection
