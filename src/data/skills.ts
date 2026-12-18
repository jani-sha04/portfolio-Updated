import type { Domain } from '../types'

/**
 * Skills are shown by the kind of evidence behind them, never by invented percentages.
 *  - built:     used in one of the projects listed (see `projects`)
 *  - certified: covered by a certification on this site
 *  - trained:   learned through structured training / coursework
 *  - familiar:  listed on the resume, working knowledge, not tied to a featured project
 */
export type SkillLevel = 'built' | 'certified' | 'trained' | 'familiar'

export const levelMeta: Record<SkillLevel, { label: string; hint: string }> = {
  built: { label: 'Built with it', hint: 'Used in a featured project' },
  certified: { label: 'Certified', hint: 'Covered by a certification' },
  trained: { label: 'Trained', hint: 'Learned through training or coursework' },
  familiar: { label: 'Working knowledge', hint: 'Listed on resume, not tied to a featured project' },
}

export interface Skill {
  name: string
  level: SkillLevel
  /** project slugs where this skill was used */
  projects?: string[]
  note?: string
  domains?: Domain[]
}

export interface SkillCategory {
  id: string
  title: string
  blurb: string
  icon: 'code' | 'server' | 'brain' | 'cloud' | 'database'
  skills: Skill[]
}

const F = 'fortivex-ai-voice-agent'
const S = 'self-healing-web-server'
const R = 'the-research-desk'
const M = 'resumatch'

export const skillCategories: SkillCategory[] = [
  {
    id: 'programming',
    title: 'Programming',
    blurb: 'Languages used for projects and for data-structures practice.',
    icon: 'code',
    skills: [
      { name: 'Python', level: 'built', projects: [F, S, M], domains: ['backend', 'ai'] },
      { name: 'C++', level: 'trained', note: 'DSA training with Cipher Schools', domains: ['backend'] },
      { name: 'C', level: 'familiar', domains: ['backend'] },
      { name: 'Java', level: 'familiar', domains: ['backend'] },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & Development',
    blurb: 'APIs and the web interfaces on top of them.',
    icon: 'server',
    skills: [
      { name: 'FastAPI', level: 'built', projects: [F, S, M], domains: ['backend'] },
      { name: 'REST APIs', level: 'built', projects: [F, S, M], domains: ['backend'] },
      { name: 'React', level: 'built', projects: [F, S, M], domains: ['backend'] },
      { name: 'TypeScript', level: 'built', projects: [R], domains: ['backend'] },
      { name: 'Next.js', level: 'built', projects: [R], domains: ['backend'] },
      { name: 'HTML', level: 'built', projects: [F, M], domains: ['backend'] },
      { name: 'CSS', level: 'built', projects: [F, M], domains: ['backend'] },
    ],
  },
  {
    id: 'ai',
    title: 'AI & Intelligent Systems',
    blurb: 'Applied AI: retrieval, agents, speech and LLM integration.',
    icon: 'brain',
    skills: [
      { name: 'Gemini', level: 'built', projects: [F], domains: ['ai'] },
      { name: 'LLM integration', level: 'built', projects: [F, R, M], domains: ['ai'] },
      { name: 'RAG', level: 'built', projects: [F], domains: ['ai'] },
      { name: 'LangGraph.js', level: 'built', projects: [R], domains: ['ai'] },
      { name: 'AI agent workflows', level: 'built', projects: [R, F], domains: ['ai'] },
      { name: 'Whisper', level: 'built', projects: [F], note: 'via whisper.cpp', domains: ['ai'] },
      { name: 'Piper', level: 'built', projects: [F], domains: ['ai'] },
    ],
  },
  {
    id: 'cloud-devops',
    title: 'Cloud & DevOps',
    blurb: 'Cloud platforms, infrastructure as code and automation.',
    icon: 'cloud',
    skills: [
      { name: 'AWS', level: 'built', projects: [M, S], domains: ['cloud'] },
      { name: 'EC2', level: 'built', projects: [S], note: 'Terraform-defined', domains: ['cloud'] },
      { name: 'Lambda', level: 'built', projects: [M], domains: ['cloud'] },
      { name: 'S3', level: 'familiar', domains: ['cloud'] },
      { name: 'IAM', level: 'familiar', domains: ['cloud'] },
      { name: 'CloudFormation', level: 'familiar', domains: ['cloud', 'devops'] },
      { name: 'CloudFront', level: 'familiar', domains: ['cloud'] },
      { name: 'Microsoft Azure', level: 'certified', note: 'Azure Administrator Associate', domains: ['cloud'] },
      { name: 'Azure Virtual Machines', level: 'certified', domains: ['cloud'] },
      { name: 'Azure Storage', level: 'certified', domains: ['cloud'] },
      { name: 'Azure IAM', level: 'certified', domains: ['cloud'] },
      { name: 'Infrastructure as Code', level: 'built', projects: [S], domains: ['devops'] },
      { name: 'Terraform', level: 'built', projects: [S], note: 'configuration validated', domains: ['devops'] },
      { name: 'Ansible', level: 'built', projects: [S], domains: ['devops'] },
      { name: 'Nagios', level: 'built', projects: [S], domains: ['devops'] },
      { name: 'CI/CD', level: 'familiar', domains: ['devops'] },
      { name: 'Linux/Unix', level: 'built', projects: [S], domains: ['devops'] },
      { name: 'Bash scripting', level: 'built', projects: [S], domains: ['devops'] },
      { name: 'Docker', level: 'built', projects: [S, M], domains: ['devops'] },
      { name: 'Git', level: 'built', projects: [F, S, R, M], domains: ['devops'] },
      { name: 'GitHub', level: 'built', projects: [F, R, M], domains: ['devops'] },
    ],
  },
  {
    id: 'data-tools',
    title: 'Databases & Tools',
    blurb: 'Where data lives and how work is tracked.',
    icon: 'database',
    skills: [
      { name: 'SQLite', level: 'built', projects: [F, S], domains: ['backend'] },
      { name: 'ChromaDB', level: 'built', projects: [F], domains: ['ai'] },
      { name: 'DynamoDB', level: 'built', projects: [M], domains: ['cloud'] },
      { name: 'MySQL', level: 'familiar', domains: ['backend'] },
      { name: 'Jira', level: 'familiar' },
      { name: 'MS Project', level: 'familiar' },
    ],
  },
]
