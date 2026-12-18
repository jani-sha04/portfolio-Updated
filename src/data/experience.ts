/**
 * Experience timeline.
 *
 * IMPORTANT: Only facts confirmed by Chinni are filled in for Frugal Testing (company, role, current status).
 * `details` is intentionally empty: add start date, responsibilities and technologies below when ready.
 * While `details` fields are empty, the UI shows a clearly marked placeholder block.
 */
export interface ExperienceItem {
  id: string
  kind: 'work' | 'training'
  org: string
  role: string
  status: string
  current?: boolean
  period?: string
  summary?: string
  responsibilities: string[]
  technologies: string[]
}

export const experience: ExperienceItem[] = [
  {
    id: 'frugal-testing',
    kind: 'work',
    org: 'Frugal Testing',
    role: 'AI Native Software Engineer',
    status: 'Current',
    current: true,
    // TODO(Chinni): add the joining date, e.g. period: 'Mon YYYY – Present'
    period: undefined,
    // TODO(Chinni): add a 1–2 sentence summary of the role
    summary: undefined,
    // TODO(Chinni): add real responsibilities, one string per bullet
    responsibilities: [],
    // TODO(Chinni): add technologies you actually use in this role
    technologies: [],
  },
  {
    id: 'cipher-schools',
    kind: 'training',
    org: 'Cipher Schools',
    role: 'Data Structures & Algorithms using C++',
    status: 'Completed',
    period: 'Jul 2025 – Aug 2025',
    summary:
      'Hands-on training on core data structures and algorithms in C++, including time and space complexity analysis and a mini project applying them to real-world scenarios.',
    responsibilities: [
      'Implemented core data structures and algorithms in C++.',
      'Analysed time and space complexity to improve program performance.',
      'Built a mini project applying DSA to real-world scenarios.',
    ],
    technologies: ['C++', 'Data Structures', 'Algorithms'],
  },
]
