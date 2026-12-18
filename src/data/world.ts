import type { Domain } from '../types'

/** The "Explore My Engineering World" explorer. Technologies and project links are real, see projects.ts. */
export interface WorldDomain {
  id: Domain
  label: string
  short: string
  statement: string
  tech: string[]
  projects: string[] // slugs
}

export const worldDomains: WorldDomain[] = [
  {
    id: 'ai',
    label: 'AI',
    short: 'Intelligent systems',
    statement:
      'Voice agents grounded in a knowledge base, and a multi-step research agent. Retrieval, speech and agent workflows wired into working products.',
    tech: ['Gemini', 'LLM integration', 'RAG', 'LangGraph.js', 'Whisper', 'Piper', 'ChromaDB'],
    projects: ['fortivex-ai-voice-agent', 'the-research-desk'],
  },
  {
    id: 'backend',
    label: 'Backend',
    short: 'APIs & data',
    statement:
      'FastAPI services and Next.js API routes with typed data models, SQLite persistence and React frontends consuming them.',
    tech: ['Python', 'FastAPI', 'REST APIs', 'TypeScript', 'Next.js', 'React', 'SQLite'],
    projects: ['fortivex-ai-voice-agent', 'resumatch', 'self-healing-web-server'],
  },
  {
    id: 'cloud',
    label: 'Cloud',
    short: 'AWS & Azure',
    statement:
      'A serverless-style AWS architecture for ResuMatch, an EC2 deployment defined in Terraform, and an Azure Administrator Associate certification.',
    tech: ['AWS', 'Lambda', 'Cognito', 'DynamoDB', 'EC2', 'Microsoft Azure', 'OCI Foundations'],
    projects: ['resumatch', 'self-healing-web-server'],
  },
  {
    id: 'devops',
    label: 'DevOps',
    short: 'Automation & reliability',
    statement:
      'Infrastructure as code, configuration management, monitoring and a guarded automated-recovery loop, plus Docker, Linux and Bash.',
    tech: ['Terraform', 'Ansible', 'Nagios', 'Docker', 'Linux/Unix', 'Bash scripting', 'Git'],
    projects: ['self-healing-web-server'],
  },
]
