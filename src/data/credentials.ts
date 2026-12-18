/**
 * Certifications, achievements and education.
 * Add `verifyUrl` to a certification once you have a real verification link, a button appears automatically.
 */
export interface Certification {
  title: string
  issuer: string
  date: string
  focus: 'cloud' | 'foundation' | 'privacy' | 'systems' | 'network'
  verifyUrl?: string
  highlight?: boolean
}

export const certifications: Certification[] = [
  {
    title: 'Microsoft Certified: Azure Administrator Associate',
    issuer: 'Microsoft',
    date: 'May 2026',
    focus: 'cloud',
    highlight: true,
  },
  {
    title: 'Oracle Cloud Infrastructure 2025 Certified Foundations Associate',
    issuer: 'Oracle',
    date: 'April 2026',
    focus: 'cloud',
    highlight: true,
  },
  {
    title: 'Privacy in Social Media in Online Social Media',
    issuer: 'NPTEL',
    date: 'October 2025',
    focus: 'privacy',
  },
  {
    title: 'Introduction of Hardware and Operating Systems',
    issuer: 'Coursera',
    date: 'November 2024',
    focus: 'systems',
  },
  {
    title: 'Fundamentals of Network Communication',
    issuer: 'Coursera',
    date: 'September 2024',
    focus: 'network',
  },
]

export const achievements = [
  {
    title: 'Second Runner-up',
    event: 'English Unplugged Group Discussion Competition',
    date: 'October 2025',
  },
  {
    title: 'Second Runner-up',
    event: 'Seeing Beyond Picture Perception Competition',
    date: 'September 2024',
  },
]

export const education = [
  {
    school: 'Lovely Professional University',
    program: 'B.Tech in Computer Science and Engineering',
    score: 'CGPA 7.28',
    period: 'August 2023 – Present',
    current: true,
  },
  {
    school: 'Tirumala Junior College',
    program: 'Intermediate',
    score: '95.8%',
    period: 'March 2022 – May 2023',
  },
  {
    school: 'Sri Prakash Vidya Niketan',
    program: 'Matriculation',
    score: '94.4%',
    period: 'March 2020 – May 2021',
  },
]
