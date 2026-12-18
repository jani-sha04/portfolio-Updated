/**
 * Core personal information. Edit this file to update name, links, contact details and navigation.
 */
export const profile = {
  name: 'Chinni Janisha',
  firstName: 'Janisha',
  title: 'AI-Native Software Engineer',
  company: 'Frugal Testing',
  location: 'India',
  email: 'janishachinni@gmail.com',
  github: 'https://github.com/jani-sha04',
  linkedin: 'http://www.linkedin.com/in/janishachinni',
  /** File lives in /public. Replace the PDF with an updated resume using the same name. */
  resumeUrl: '/Chinni_Janisha_Resume.pdf',
  resumeFileName: 'Chinni_Janisha_Resume.pdf',
  heroHeading: ['Building Intelligent Systems.', 'Engineering What’s Next.'],
  heroIntro:
    'I’m Chinni Janisha, an AI-Native Software Engineer at Frugal Testing, building intelligent applications, AI-powered agents, and reliable software systems.',
  rotatingFocus: [
    'AI agents & RAG pipelines',
    'FastAPI & REST backends',
    'AWS & Azure cloud workloads',
    'Terraform, Ansible & automated recovery',
  ],
}

export const ASSISTANT_NAME = 'Janisha’s AI Assistant'

export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
] as const

export type SectionId = (typeof navItems)[number]['id'] | 'certifications' | 'education' | 'world'

export const about = {
  lead: 'I build software where AI is part of the design, not an add-on.',
  paragraphs: [
    'I’m an AI Native Software Engineer at Frugal Testing and a Computer Science and Engineering student at Lovely Professional University. My projects follow one pattern: understand the problem, design how the parts fit together, build it, and make sure it can be deployed and keeps running.',
    'That has meant voice agents that answer from a knowledge base, a multi-step research agent, a cloud-hosted resume-matching platform, and infrastructure that monitors a web server and restarts it when it fails.',
  ],
  pillars: [
    {
      title: 'AI-native applications',
      body: 'Gemini and LLM integrations, RAG over a vector store, speech-to-text and text-to-speech, and LangGraph.js agent workflows.',
      domain: 'ai',
    },
    {
      title: 'Backend & APIs',
      body: 'FastAPI services, REST design, SQLite and SQLAlchemy data layers, with React frontends on top.',
      domain: 'backend',
    },
    {
      title: 'Cloud & DevOps exposure',
      body: 'AWS (EC2, Lambda, Cognito, DynamoDB), Microsoft Azure, Terraform, Ansible, Docker, Linux and Bash automation.',
      domain: 'cloud',
    },
    {
      title: 'Problem solving & system design',
      body: 'Breaking a vague goal into components, choosing trade-offs deliberately, and writing down why. Practised through DSA in C++ and architecture write-ups.',
      domain: 'devops',
    },
  ],
  facts: [
    ['Role', 'AI Native Software Engineer'],
    ['Company', 'Frugal Testing'],
    ['Location', 'India'],
    ['Studying', 'B.Tech CSE · Lovely Professional University'],
  ] as [string, string][],
}
