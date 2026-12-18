export type Domain = 'ai' | 'backend' | 'cloud' | 'devops'

/** How a claim is backed. Used on the self-healing case study (and anywhere evidence matters). */
export type EvidenceStatus = 'tested' | 'verified' | 'configured' | 'missing'

export interface ArchNode {
  name: string
  note?: string
  status?: EvidenceStatus
}
export interface ArchLayer {
  label: string
  nodes: ArchNode[]
}
export interface EvidenceRow {
  area: string
  status: EvidenceStatus
  note: string
}

export interface CaseStudy {
  problem: string[]
  solution: string[]
  architecture: { caption: string; layers: ArchLayer[] }
  stack: { group: string; items: string[] }[]
  workflow: { title: string; body: string }[]
  challenges: { title: string; body: string }[]
  implementation: { title: string; body: string }[]
  /** Optional evidence / verification table (used where claims must be traceable) */
  verification?: { heading: string; intro: string; rows: EvidenceRow[]; footnote?: string }
}

export type VisualKind = 'voice' | 'heal' | 'agent' | 'cloud'

export interface Project {
  slug: string
  name: string
  category: string
  period?: string
  domains: Domain[]
  tagline: string
  summary: string
  tags: string[]
  visual: VisualKind
  github?: string
  live?: string
  /** Shown when no public repo exists yet. Edit src/data/projects.ts when it is published. */
  githubNote?: string
  /** What was built, taken from the project's source/docs. Confirm and edit if your role differs. */
  contribution: string
  caseStudy: CaseStudy
}
