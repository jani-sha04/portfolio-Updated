/**
 * Single source of truth for what the assistant knows.
 * Built from the same data modules that render the site, so answers can't drift from the page.
 * Pure TypeScript (no React / DOM) so the serverless route can import it too.
 */
import { achievements, certifications, education } from '../data/credentials'
import { experience } from '../data/experience'
import { about, ASSISTANT_NAME, profile } from '../data/profile'
import { projects } from '../data/projects'
import { skillCategories } from '../data/skills'

export function knowledgeDigest(): string {
  const work = experience.find((e) => e.kind === 'work')!
  const lines: string[] = []
  lines.push(`PERSON: ${profile.name}, ${profile.title}, based in ${profile.location}.`)
  lines.push(`CURRENT ROLE: ${work.role} at ${work.org} (${work.status}).` +
    (work.period || work.responsibilities.length ? '' : ' No further details (start date, responsibilities, clients, metrics) have been provided; do not invent any.'))
  lines.push(`SUMMARY: ${about.paragraphs.join(' ')}`)
  lines.push('EDUCATION: ' + education.map((e) => `${e.school}, ${e.program}, ${e.score}, ${e.period}`).join(' | '))
  lines.push('PROJECTS:')
  for (const p of projects) {
    lines.push(`- ${p.name} (${p.category}${p.period ? ', ' + p.period : ''}): ${p.summary} Tech: ${p.tags.join(', ')}. ` +
      `${p.github ? 'GitHub: ' + p.github + '.' : 'No public repository yet.'} ${p.live ? 'Live: ' + p.live + '.' : ''} Case study at /projects/${p.slug}.`)
  }
  const sh = projects.find((p) => p.slug === 'self-healing-web-server')?.caseStudy.verification
  if (sh) lines.push('SELF-HEALING VERIFICATION: ' + sh.rows.map((r) => `${r.area} [${r.status}]: ${r.note}`).join(' '))
  lines.push('SKILLS (with evidence level): ' + skillCategories.map((c) => `${c.title}: ${c.skills.map((s) => `${s.name} (${s.level})`).join(', ')}`).join(' | '))
  lines.push('CERTIFICATIONS: ' + certifications.map((c) => `${c.title} — ${c.issuer}, ${c.date}`).join(' | '))
  lines.push('ACHIEVEMENTS: ' + achievements.map((a) => `${a.title}, ${a.event}, ${a.date}`).join(' | '))
  lines.push(`CONTACT: email ${profile.email}; GitHub ${profile.github}; LinkedIn ${profile.linkedin}; resume at ${profile.resumeUrl}. The phone number is not shared on this site.`)
  return lines.join('\n')
}

export const SYSTEM_PROMPT = `You are ${ASSISTANT_NAME}, a friendly, slightly playful, professional guide on Chinni Janisha's portfolio website.
Answer ONLY from the portfolio facts below. If something is not in the facts (salary, availability, specific Frugal Testing work, metrics, phone number, opinions), say you don't have that information and suggest emailing her. Never invent employers, dates, metrics, users, or skills. Refer to her as "Janisha" or "she". Keep answers under 120 words, conversational, no headings. You may use **bold** for project names.

PORTFOLIO FACTS
${knowledgeDigest()}`
