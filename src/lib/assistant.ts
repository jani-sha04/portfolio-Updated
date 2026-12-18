/**
 * Local, deterministic knowledge-based assistant engine.
 * It answers every portfolio question without any API key and returns navigation actions
 * (scroll to a section, open a case study, download the resume, copy the email, …).
 */
import { achievements, certifications, education } from '../data/credentials'
import { experience } from '../data/experience'
import { about, profile } from '../data/profile'
import { projects } from '../data/projects'
import { levelMeta, skillCategories, type Skill } from '../data/skills'
import type { Domain } from '../types'

export type AssistantAction =
  | { kind: 'section'; id: string; label: string; filter?: Domain }
  | { kind: 'project'; slug: string; label: string }
  | { kind: 'link'; href: string; label: string; external?: boolean }
  | { kind: 'resume'; label: string }
  | { kind: 'copy-email'; label: string }
  | { kind: 'ask'; question: string; label?: string }
  | { kind: 'theme'; label: string }

export interface AssistantReply {
  intent: string
  text: string
  actions: AssistantAction[]
  followUps: string[]
}

export const STARTERS = [
  'Who is Janisha?',
  'Explore her AI projects',
  'What technologies does she work with?',
  'Tell me about her experience',
  'Let’s connect!',
]

export const GREETING =
  'Hey! I’m **Janisha’s AI buddy**. 👋 Want to explore her projects, discover her tech stack, or learn what she’s building? I’m here to show you around!'

/* ------------------------------------------------------------------ helpers */
const P = (slug: string) => projects.find((p) => p.slug === slug)!
const fortivex = P('fortivex-ai-voice-agent')
const selfheal = P('self-healing-web-server')
const research = P('the-research-desk')
const resumatch = P('resumatch')

const work = experience.find((e) => e.kind === 'work')!
const projAction = (p: (typeof projects)[number], label?: string): AssistantAction => ({
  kind: 'project',
  slug: p.slug,
  label: label ?? `Open ${p.name}`,
})
const section = (id: string, label: string, filter?: Domain): AssistantAction => ({ kind: 'section', id, label, filter })
const emailActions = (): AssistantAction[] => [
  { kind: 'link', href: `mailto:${profile.email}`, label: `Email ${profile.email}` },
  { kind: 'copy-email', label: 'Copy email' },
  { kind: 'link', href: profile.linkedin, label: 'LinkedIn', external: true },
]
const pick = <T,>(arr: T[], seed: string): T => arr[[...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % arr.length]

/* ------------------------------------------------------------------ technology lookup */
const allSkills: { skill: Skill; category: string }[] = skillCategories.flatMap((c) => c.skills.map((s) => ({ skill: s, category: c.title })))

const aliases: Record<string, string[]> = {
  aws: ['aws', 'amazon web services'],
  'microsoft azure': ['azure', 'microsoft azure', 'az-104', 'az104'],
  'c++': ['c++', 'cpp'],
  java: ['java'],
  c: [],
  'ci/cd': ['ci/cd', 'cicd', 'ci cd', 'pipeline', 'pipelines'],
  'infrastructure as code': ['iac', 'infrastructure as code'],
  'linux/unix': ['linux', 'unix'],
  'bash scripting': ['bash', 'shell script'],
  'llm integration': ['llm', 'llms', 'large language model'],
  'langgraph.js': ['langgraph'],
  'ai agent workflows': ['ai agent', 'agents', 'agentic'],
  'rest apis': ['rest api', 'restful', 'rest'],
  'ms project': ['ms project', 'microsoft project'],
  'next.js': ['next.js', 'nextjs', 'next js'],
  rag: ['rag', 'retrieval augmented', 'retrieval-augmented'],
}

function findSkill(q: string): { skill: Skill; category: string } | undefined {
  const hay = ` ${q} `
  let best: { skill: Skill; category: string; len: number } | undefined
  for (const { skill, category } of allSkills) {
    const key = skill.name.toLowerCase()
    const names = new Set([key, ...(aliases[key] ?? [])].filter(Boolean))
    for (const n of names) {
      const re = new RegExp(`(^|[^a-z0-9+#])${n.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}($|[^a-z0-9+#])`, 'i')
      if (re.test(hay) && (!best || n.length > best.len)) best = { skill, category, len: n.length }
    }
  }
  return best
}

function techReply(s: Skill, category: string): AssistantReply {
  const names = (s.projects ?? []).map((slug) => P(slug))
  const list = names.map((p) => `**${p.name}**`).join(', ')
  let text: string
  if (s.level === 'built') {
    text = `Yes, Janisha has hands-on experience with **${s.name}**. She has used it in ${list}${s.note ? ` (${s.note})` : ''}.`
  } else if (s.level === 'certified') {
    text = `**${s.name}** is covered by her **Microsoft Certified: Azure Administrator Associate** certification (May 2026). I don’t have a featured project built on it yet.`
  } else if (s.level === 'trained') {
    text = `She’s trained in **${s.name}**${s.note ? `: ${s.note}` : ''}. It’s ${levelMeta.trained.hint.toLowerCase()}, rather than part of a featured project.`
  } else {
    text = `**${s.name}** is on her resume as working knowledge. It isn’t part of one of her featured projects, so I won’t oversell it. Her strongest, project-backed skills are in ${category === 'Cloud & DevOps' ? 'AWS, Terraform and Docker' : 'Python, FastAPI and AI integrations'}.`
  }
  if (/^(aws|lambda|ec2|s3|iam|cloudformation|cloudfront)$/i.test(s.name)) {
    text += ' She also holds the **Azure Administrator Associate** and **OCI Foundations** certifications.'
  }
  return {
    intent: 'tech',
    text,
    actions: [...names.slice(0, 2).map((p) => projAction(p)), ...(s.level === 'certified' ? [section('certifications', 'See certifications')] : []), section('skills', 'See all skills')],
    followUps: ['What technologies does she work with?', 'Show me her DevOps projects'],
  }
}

/* ------------------------------------------------------------------ intents */
type Rule = [RegExp, number]
interface Intent {
  id: string
  rules: Rule[]
  exclude?: RegExp
  reply: (q: string) => AssistantReply
}

const projectLine = (p: (typeof projects)[number]) => `**${p.name}**: ${p.tagline}`

const intents: Intent[] = [
  {
    id: 'aws-cert',
    rules: [[/aws.{0,20}certif|certif.{0,20}aws|amazon.{0,20}certif/, 20]],
    reply: () => ({
      intent: 'aws-cert',
      text: `Janisha doesn’t list an AWS certification. Her certifications are **Microsoft Azure Administrator Associate** and **Oracle Cloud Infrastructure Foundations Associate**. Her AWS experience is hands-on, through **ResuMatch** (Lambda, Cognito, DynamoDB) and EC2 infrastructure defined with Terraform in the **Self-Healing Web Server**.`,
      actions: [section('certifications', 'See certifications'), projAction(resumatch)],
      followUps: ['Does she have experience with AWS?', 'What certifications does she have?'],
    }),
  },
  {
    id: 'what-is-rag',
    rules: [[/what('?s| is| are)? (a |an |the )?(rag|retrieval)/, 20], [/(explain|define|meaning of).*\brag\b/, 20]],
    reply: () => ({
      intent: 'what-is-rag',
      text: `**RAG** (Retrieval-Augmented Generation) means the model looks up relevant passages from a knowledge base before answering, so replies are grounded in real documents instead of just its training data. Janisha used it in the **Fortivex AI Voice Agent**: documents are embedded into **ChromaDB**, relevant chunks are retrieved for each question, and **Gemini** answers using them.`,
      actions: [projAction(fortivex, 'See how it’s used')],
      followUps: ['How does her voice agent work?', 'Which AI projects has she built?'],
    }),
  },
  {
    id: 'ml',
    rules: [[/machine learning|deep learning|\bml\b|neural|\bcnn\b|data science|computer vision|\bnlp\b|researcher/, 9]],
    reply: () => ({
      intent: 'ml',
      text: `Janisha’s featured work is **applied AI engineering**: integrating LLMs, building RAG pipelines, speech interfaces and agent workflows into working software. ResuMatch uses classic NLP (TF-IDF and cosine similarity) for matching. She’s a software engineer who builds with AI, not an AI researcher, and the portfolio doesn’t claim otherwise.`,
      actions: [section('projects', 'See AI projects', 'ai')],
      followUps: ['Explore her AI projects', 'What technologies does she work with?'],
    }),
  },
  {
    id: 'site',
    rules: [[/who (made|built|created|designed|developed) (this|the (site|website|portfolio|page))|how (was|is) (this|the) (site|website|portfolio|page) (made|built)|tech(nologies)? (used )?(on|for|in) (this|the) (site|website|portfolio)/, 20]],
    reply: () => ({
      intent: 'site',
      text: 'This portfolio is built with **React**, **TypeScript**, **Vite** and **Tailwind CSS**, with Motion for animation. I run on a local knowledge base generated from the same data that renders the page, so I can’t drift from what’s actually shown.',
      actions: [section('about', 'Read About')],
      followUps: ['Who is Janisha?', 'Explore her AI projects'],
    }),
  },
  {
    id: 'what-is-self-healing',
    rules: [[/what('?s| is| are)? (a |an |the )?self[- ]?heal/, 20], [/(explain|define|meaning).*(self[- ]?heal)/, 20]],
    reply: () => ({
      intent: 'what-is-self-healing',
      text: `A **self-healing web server** notices when it has stopped working and fixes itself without a human stepping in. It monitors health, detects a failure, runs a recovery action (like restarting the service), then verifies it’s back. Janisha’s version uses Terraform and Ansible for setup, Nagios plus a FastAPI monitor for detection, and a guarded recovery script (lock, cooldown, max 3 retries) so it can’t get stuck in a restart loop. Want the architecture?`,
      actions: [projAction(selfheal, 'Explore the architecture'), section('projects', 'Go to projects', 'devops')],
      followUps: ['Show me her DevOps projects', 'Does she have experience with AWS?'],
    }),
  },
  {
    id: 'fortivex-how',
    rules: [[/(how).*(voice|fortivex|sales agent|speech).*(work|function|flow|built)/, 11], [/(voice|fortivex).*(work|workflow|architecture|pipeline|flow|rag)/, 10], [/(whisper|piper|speech[- ]to[- ]text|text[- ]to[- ]speech)/, 6], [/\brag\b.*(work|project|her|use|built)|(her|project).*\brag\b/, 9]],
    reply: () => ({
      intent: 'fortivex-how',
      text: `Here’s how the **Fortivex AI Voice Agent** works: the visitor speaks, **Whisper** transcribes it, the agent retrieves relevant passages from a **ChromaDB** knowledge base (RAG), **Gemini** writes the reply and can call tools to check slots and book appointments, then **Piper** speaks the answer back. Leads, sentiment and call summaries are stored via a **FastAPI** + SQLite backend and shown in a React dashboard.`,
      actions: [projAction(fortivex, 'See the full case study'), { kind: 'link', href: fortivex.github!, label: 'GitHub repo', external: true }],
      followUps: ['What technologies does she work with?', 'Which AI projects has she built?'],
    }),
  },
  {
    id: 'fortivex',
    rules: [[/fortivex/, 9], [/voice (agent|assistant|bot)|sales (voice )?agent/, 7]],
    reply: () => ({
      intent: 'fortivex',
      text: `**Fortivex AI Voice Agent** is ${fortivex.summary.replace(/^An /, 'an ')} It’s built with Python and FastAPI, a React/Vite frontend, Gemini, RAG over ChromaDB, Whisper for speech-to-text and Piper for text-to-speech.`,
      actions: [projAction(fortivex, 'Open the case study'), { kind: 'link', href: fortivex.github!, label: 'GitHub repo', external: true }],
      followUps: ['How does her voice agent work?', 'Tell me about The Research Desk'],
    }),
  },
  {
    id: 'selfheal',
    rules: [[/self[- ]?heal/, 9], [/(web ?server|nagios|terraform|ansible|auto(mated)? recovery|downtime)/, 6]],
    reply: () => ({
      intent: 'selfheal',
      text: `**Self-Healing Web Server** explores infrastructure monitoring and automated recovery: Terraform provisions an AWS EC2 server, Ansible configures Nginx and Nagios, monitors detect failure, and a guarded \`recovery.sh\` restarts the service and verifies HTTP 200. The case study is explicit about what was tested versus only configured.`,
      actions: [projAction(selfheal, 'Explore its architecture'), section('projects', 'Go to projects', 'devops')],
      followUps: ['What is a self-healing web server?', 'Does she have experience with AWS?'],
    }),
  },
  {
    id: 'research',
    rules: [[/research (desk|agent)|the research desk/, 10], [/(langgraph|tavily|investment|invest\b|watch\b|pass\b.*verdict)/, 8]],
    reply: () => ({
      intent: 'research',
      text: `**The Research Desk** is an AI investment research agent. Give it a company name and a **LangGraph.js** workflow searches the web with **Tavily**, analyses business, financials, sentiment and risk in separate steps, then issues an **INVEST**, **WATCH** or **PASS** verdict with a confidence score, thesis and risks. Built with TypeScript and Next.js.`,
      actions: [projAction(research, 'Open the case study'), { kind: 'link', href: research.live!, label: 'Live demo', external: true }, { kind: 'link', href: research.github!, label: 'GitHub repo', external: true }],
      followUps: ['Which AI projects has she built?', 'Tell me about ResuMatch'],
    }),
  },
  {
    id: 'resumatch',
    rules: [[/resu-?match|resume match/, 10], [/(cognito|dynamodb|ats|job[- ]fit|candidate)/, 7]],
    reply: () => ({
      intent: 'resumatch',
      text: `**ResuMatch** is a cloud-based resume matching platform that automates candidate-to-job fit analysis. It uses a **FastAPI** REST backend with **AWS Lambda**, **AWS Cognito** for authentication, **DynamoDB** for storage and a responsive **React** frontend. Matching compares resume and job text and surfaces keyword gaps.`,
      actions: [projAction(resumatch, 'Open the case study'), { kind: 'link', href: resumatch.live!, label: 'Live demo', external: true }, { kind: 'link', href: resumatch.github!, label: 'GitHub repo', external: true }],
      followUps: ['Does she have experience with AWS?', 'Show me her DevOps projects'],
    }),
  },
  {
    id: 'ai-projects',
    rules: [[/(ai|llm|genai|agent|ml|machine learning|intelligent).{0,20}(project|work|app|system|built)/, 8], [/(project|built|work).{0,20}\b(ai|llm|genai|agents?)\b/, 8], [/(explore|show|see).{0,20}\bai\b/, 8], [/\bai\b.*(experience|background)/, 5]],
    reply: () => ({
      intent: 'ai-projects',
      text: `Janisha has worked on AI-powered systems including **${fortivex.name}** (voice + RAG) and **${research.name}** (a multi-step LangGraph.js agent). ${resumatch.name} also uses LLM integration for resume suggestions. Let me take you to the projects section.`,
      actions: [section('projects', 'Show AI projects', 'ai'), projAction(fortivex), projAction(research)],
      followUps: ['How does her voice agent work?', 'Tell me about The Research Desk'],
    }),
  },
  {
    id: 'devops',
    rules: [[/devops|dev ops|infrastructure|sre|reliability|monitoring|automation|iac\b|ci\/?cd|deploy/, 8]],
    reply: () => ({
      intent: 'devops',
      text: `Her **Self-Healing Web Server** project explores infrastructure monitoring and automated recovery with Terraform, Ansible, Nagios and a guarded Bash recovery script. You can explore its architecture in the projects section. She also works with Docker, Linux and Git, and ResuMatch is set up with Docker Compose.`,
      actions: [projAction(selfheal, 'Open Self-Healing Web Server'), section('projects', 'Show DevOps projects', 'devops')],
      followUps: ['What is a self-healing web server?', 'What technologies does she work with?'],
    }),
  },
  {
    id: 'cloud',
    rules: [[/cloud|serverless|lambda|azure|oracle|\boci\b/, 7]],
    reply: () => ({
      intent: 'cloud',
      text: `On the cloud side, Janisha designed **ResuMatch** around AWS (Lambda, Cognito, DynamoDB) and defined the **Self-Healing Web Server** infrastructure on EC2 with Terraform. She’s also certified: **Microsoft Azure Administrator Associate** (May 2026) and **Oracle Cloud Infrastructure 2025 Foundations Associate** (April 2026).`,
      actions: [projAction(resumatch), section('projects', 'Show cloud projects', 'cloud'), section('certifications', 'See certifications')],
      followUps: ['Tell me about her certifications', 'Does she have experience with AWS?'],
    }),
  },
  {
    id: 'backend',
    rules: [[/back-?end|\bapis?\b|server[- ]side|rest\b/, 7]],
    reply: () => ({
      intent: 'backend',
      text: `Backend is a core strength: she builds **FastAPI** services in Python (Fortivex, ResuMatch and the Self-Healing control plane) with SQLAlchemy/SQLite data layers and typed Pydantic schemas, plus a Next.js API route that runs the Research Desk agent. React frontends sit on top.`,
      actions: [section('projects', 'Show backend projects', 'backend'), projAction(fortivex)],
      followUps: ['What technologies does she work with?', 'Tell me about Fortivex AI'],
    }),
  },
  {
    id: 'projects',
    rules: [[/project|portfolio|what has she (built|made|done)|showcase|work samples|builds?\b/, 5]],
    reply: () => ({
      intent: 'projects',
      text: `Janisha has four featured projects:\n• ${projects.map(projectLine).join('\n• ')}\n\nEach has a full case study. Want me to open one?`,
      actions: [section('projects', 'Go to projects'), ...projects.map((p) => projAction(p, p.name))],
      followUps: ['Explore her AI projects', 'Show me her DevOps projects'],
    }),
  },
  {
    id: 'skills',
    rules: [[/skill|technolog|tech stack|\bstack\b|languages?\b|tools\b|work(s)? with|proficien|expertise|what (does|can) she know/, 6], [/what.*(know|use)\b/, 3]],
    reply: () => ({
      intent: 'skills',
      text: `Here’s the overview:\n• **Programming:** Python, C++, C, Java\n• **Backend:** FastAPI, REST APIs, React, TypeScript, Next.js\n• **AI:** Gemini, LLM integration, RAG, LangGraph.js, Whisper, Piper\n• **Cloud & DevOps:** AWS (EC2, Lambda, Cognito), Azure, Terraform, Ansible, Docker, Linux, Git\n• **Data & tools:** SQLite, ChromaDB, MySQL, Jira, MS Project\nOn the page every skill is labelled by its evidence (built, certified, trained) rather than a made-up percentage.`,
      actions: [section('skills', 'Explore skills'), section('world', 'Engineering world')],
      followUps: ['Does she have experience with AWS?', 'Explore her AI projects'],
    }),
  },
  {
    id: 'current',
    rules: [[/(what|where).{0,30}\b(she|janisha|her)\b.{0,25}(currently|right now|\bnow\b|these days)/, 8], [/(is|does) (she|janisha) (still )?(work|working|employed)/, 8], [/current(ly)? (role|job|position|work|employer|company)/, 9], [/frugal/, 9], [/(where|what).{0,15}(does|is).{0,12}(she|janisha).{0,10}(work|employ)/, 8], [/what does she (do|work on)/, 6], [/\b(job|position|role|employer|company)\b/, 4]],
    exclude: /work(s)? with|technolog|skills?/,
    reply: () => ({
      intent: 'current',
      text: `Janisha is currently working as an **${work.role}** at **${work.org}**. I don’t have details about the specific work, tenure or projects there, so I won’t guess. For that, the best route is to ask her directly.`,
      actions: [section('experience', 'View experience'), ...emailActions().slice(0, 2)],
      followUps: ['Tell me about her experience', 'Why should I consider her for a software engineering role?'],
    }),
  },
  {
    id: 'experience',
    rules: [[/experience|career|work history|background|journey|professional|timeline/, 5]],
    reply: () => ({
      intent: 'experience',
      text: `Janisha is an **${work.role}** at **${work.org}** (current). Before that, she completed DSA-in-C++ training with Cipher Schools (Jul–Aug 2025) and built four end-to-end projects across AI, backend, cloud and DevOps while studying B.Tech CSE at Lovely Professional University. I don’t have the specifics of her Frugal Testing responsibilities.`,
      actions: [section('experience', 'See the timeline'), section('projects', 'See her projects')],
      followUps: ['Explore her AI projects', 'Tell me about her certifications'],
    }),
  },
  {
    id: 'education',
    rules: [[/education|stud(y|ied|ies|ying)|graduat|college|universit|degree|b\.?\s?tech|cgpa|gpa|school|\blpu\b|lovely|percentage|marks|qualification|intermediate|matric/, 7]],
    reply: () => ({
      intent: 'education',
      text: `She’s pursuing a **B.Tech in Computer Science and Engineering** at **Lovely Professional University** (Aug 2023 – present, CGPA ${education[0].score.replace('CGPA ', '')}). Before that: Intermediate at Tirumala Junior College (95.8%) and Matriculation at Sri Prakash Vidya Niketan (94.4%).`,
      actions: [section('education', 'See education')],
      followUps: ['Tell me about her certifications', 'Who is Janisha?'],
    }),
  },
  {
    id: 'certs',
    rules: [[/certif|credential|coursera|nptel|azure admin|diploma|course/, 8]],
    reply: () => ({
      intent: 'certs',
      text: `Her certifications:\n${certifications.map((c) => `• **${c.title}**, ${c.issuer} (${c.date})`).join('\n')}`,
      actions: [section('certifications', 'See certifications')],
      followUps: ['Does she have experience with AWS?', 'What achievements does she have?'],
    }),
  },
  {
    id: 'achievements',
    rules: [[/achiev|award|competition|runner|prize|recogni|honou?r|\bwon\b.*\b(she|her|janisha)\b|\b(she|janisha)\b.*\bwon\b/, 8]],
    reply: () => ({
      intent: 'achievements',
      text: `She placed **Second Runner-up** twice: ${achievements.map((a) => `in the **${a.event}** (${a.date})`).join(' and ')}. It shows communication and observation skills alongside the technical side.`,
      actions: [section('achievements', 'See achievements')],
      followUps: ['Tell me about her certifications', 'Why should I consider her for a software engineering role?'],
    }),
  },
  {
    id: 'github',
    rules: [[/github|git hub|repos?\b|repositor|source code|code samples|open[- ]source/, 9]],
    reply: () => ({
      intent: 'github',
      text: `You can browse her code on GitHub: **${profile.github.replace('https://', '')}**. Public repos include Fortivex AI Voice Agent, the AI investment research agent and ResuMatch.`,
      actions: [{ kind: 'link', href: profile.github, label: 'Open GitHub', external: true }, { kind: 'link', href: fortivex.github!, label: 'Fortivex repo', external: true }],
      followUps: ['Tell me about Fortivex AI', 'How can I contact her?'],
    }),
  },
  {
    id: 'linkedin',
    rules: [[/linked ?in/, 10]],
    reply: () => ({
      intent: 'linkedin',
      text: 'Here’s her LinkedIn. It’s a good place to connect professionally.',
      actions: [{ kind: 'link', href: profile.linkedin, label: 'Open LinkedIn', external: true }, ...emailActions().slice(0, 1)],
      followUps: ['How can I contact her?', 'Can I see her resume?'],
    }),
  },
  {
    id: 'resume',
    rules: [[/resume|\bcv\b|curriculum vitae/, 9]],
    exclude: /resu-?match|resume match/,
    reply: () => ({
      intent: 'resume',
      text: 'Of course! Her latest resume is one click away (PDF).',
      actions: [{ kind: 'resume', label: 'Download resume' }],
      followUps: ['How can I contact her?', 'Tell me about her experience'],
    }),
  },
  {
    id: 'contact',
    rules: [[/contact|reach|e-?mail|get in touch|talk to|message|collaborat|connect|hire|hiring|recruit|opportunit|offer\b/, 7]],
    reply: () => ({
      intent: 'contact',
      text: `Glad you asked! Email her at **${profile.email}** or message her on LinkedIn. There’s also a contact form at the bottom of the page.`,
      actions: [...emailActions(), section('contact', 'Open contact form')],
      followUps: ['Can I see her resume?', 'Where can I see her GitHub?'],
    }),
  },
  {
    id: 'why-hire',
    rules: [[/why (should|would|hire|consider)|should i (hire|consider)|hire her|good fit|strengths?|what makes her|stand out|why her|worth (hiring|considering)/, 10]],
    reply: () => ({
      intent: 'why-hire',
      text: `Here’s the honest pitch: Janisha builds things end to end. She has shipped AI systems (voice + RAG, a LangGraph.js agent), FastAPI backends and cloud/DevOps work (AWS, Terraform, Ansible) and documents the trade-offs behind them. She’s an **${work.role}** at ${work.org}, holds **Azure Administrator Associate** and **OCI Foundations** certifications, and her case studies label what’s tested versus only configured. I don’t make up metrics, and neither does her portfolio.`,
      actions: [section('projects', 'See the projects'), { kind: 'resume', label: 'Download resume' }, section('contact', 'Get in touch')],
      followUps: ['Tell me about her experience', 'How can I contact her?'],
    }),
  },
  {
    id: 'interests',
    rules: [[/interest|passion|focus|ai[- ]native|specializ|specialis|what does she (like|enjoy|care)|motivat/, 6]],
    reply: () => ({
      intent: 'interests',
      text: `Her focus is **AI-native software**: ${about.lead.toLowerCase()} That means AI integrations (Gemini, LLM agents, RAG, speech), solid backend and API design, and the cloud and DevOps work needed to run them reliably. She likes practical, real-world apps over demos.`,
      actions: [section('about', 'Read About'), section('projects', 'See the projects', 'ai')],
      followUps: ['Explore her AI projects', 'What technologies does she work with?'],
    }),
  },
  {
    id: 'who',
    rules: [[/who (is|'?s) (she|janisha|chinni)|introduce|tell me (more )?about (her|janisha|chinni)( please)?\??$|\bbio\b|^(janisha|chinni janisha)\??$/, 9]],
    reply: () => ({
      intent: 'who',
      text: `**Chinni Janisha** is an **${profile.title}** based in ${profile.location}, currently at **${profile.company}**. She’s completing a B.Tech in Computer Science and Engineering at Lovely Professional University, and builds intelligent applications: AI agents, FastAPI backends, cloud-native apps and automation. Her projects include a voice sales agent, an investment research agent, a resume-matching platform and a self-healing web server.`,
      actions: [section('about', 'Read About'), section('projects', 'See projects')],
      followUps: ['What does she currently work on?', 'Explore her AI projects'],
    }),
  },
  {
    id: 'location',
    rules: [[/where.*(based|live|located|from|stay)|location|city|country|relocat/, 8]],
    reply: () => ({
      intent: 'location',
      text: `She’s based in **${profile.location}**. For anything about location or working arrangements, email her and she’ll tell you directly.`,
      actions: emailActions().slice(0, 2),
      followUps: ['How can I contact her?'],
    }),
  },
  {
    id: 'unknowable',
    rules: [[/salary|ctc|pay\b|notice period|available|availability|open to work|looking for (a )?(job|work|role)|phone|whatsapp|mobile|\bage\b|married|home address|street address/, 8]],
    reply: () => ({
      intent: 'unknowable',
      text: 'That’s not something I have, and I’d rather not guess. Janisha is currently employed at Frugal Testing; for opportunities, availability or other details, please email her directly.',
      actions: emailActions().slice(0, 2),
      followUps: ['How can I contact her?', 'Can I see her resume?'],
    }),
  },
  {
    id: 'world',
    rules: [[/engineering world|explore (her )?(world|domains?)/, 9]],
    reply: () => ({
      intent: 'world',
      text: 'The **Engineering World** explorer lets you pick AI, Backend, Cloud or DevOps and see the related technologies and projects. I’ll take you there.',
      actions: [section('world', 'Open the explorer')],
      followUps: ['Explore her AI projects', 'Show me her DevOps projects'],
    }),
  },
  {
    id: 'theme',
    rules: [[/dark mode|light mode|theme|dark theme|light theme/, 9]],
    reply: () => ({
      intent: 'theme',
      text: 'Sure. You can switch themes with the sun/moon toggle in the navigation, or I can do it for you.',
      actions: [{ kind: 'theme', label: 'Switch theme' }],
      followUps: ['Who is Janisha?'],
    }),
  },
  {
    id: 'assistant',
    rules: [[/about yourself|who are you|what are you|your name|are you (a |an )?(bot|ai|real|human|robot)|how do you work|are you chatgpt|are you claude/, 9]],
    reply: () => ({
      intent: 'assistant',
      text: 'I’m **Janisha’s AI Assistant**, a guide built into this portfolio. I answer from her portfolio’s own data, so I stick to what’s actually on the page, and I can take you to the right section. (No made-up facts. I promise.)',
      actions: [],
      followUps: STARTERS.slice(0, 3),
    }),
  },
  {
    id: 'fun',
    rules: [[/joke|fun fact|surprise me|bored|riddle/, 9]],
    reply: (q) => ({
      intent: 'fun',
      text: pick(
        [
          'Why did the self-healing server get promoted? It kept bouncing back. 🥁',
          'Fun fact: Janisha’s Self-Healing Web Server refuses to restart more than 3 times in a row. Even robots need boundaries.',
          'A RAG pipeline walks into a bar and says: “I’d like the answer, but only if you can cite your sources.”',
        ],
        q,
      ),
      actions: [],
      followUps: ['Show me her DevOps projects', 'Who is Janisha?'],
    }),
  },
  {
    id: 'help',
    rules: [[/\bhelp\b|what do you know|what can you (do|answer)|options|menu|how (can|do) you|how do i use|what (should|can) i ask/, 8]],
    reply: () => ({
      intent: 'help',
      text: 'I can tell you about Janisha’s background, current role, projects (with case studies), skills, certifications, achievements and education, and take you to any section, open her GitHub and LinkedIn, download her resume or help you contact her. Try one of these:',
      actions: [],
      followUps: STARTERS,
    }),
  },
  {
    id: 'thanks',
    rules: [[/^(thanks|thank you|thx|ty|cheers|great|awesome|nice|cool|perfect|got it|ok(ay)?)\b/, 8]],
    reply: (q) => ({
      intent: 'thanks',
      text: pick(['Happy to help! Anything else you’d like to know about Janisha?', 'Anytime! Want to see her projects or grab her resume?', 'You’re welcome! I’m here if you have more questions.'], q),
      actions: [],
      followUps: ['Explore her AI projects', 'Can I see her resume?'],
    }),
  },
  {
    id: 'greeting',
    rules: [[/^(hi|hello|hey|hola|namaste|yo|good (morning|afternoon|evening)|sup|howdy)\b/, 8]],
    reply: () => ({
      intent: 'greeting',
      text: 'Hello! 👋 I’m Janisha’s AI Assistant. What would you like to explore: her projects, skills, or how to get in touch?',
      actions: [],
      followUps: STARTERS,
    }),
  },
]

/* ------------------------------------------------------------------ public API */
const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9+#./'\- ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export function answer(question: string): AssistantReply {
  const q = normalise(question)
  if (!q) return fallback(question)

  // technology-specific questions ("does she know Docker?")
  const tech = findSkill(q)
  const asksAboutTech = tech && /(experience|know|knows|familiar|worked|work with|use|used|using|skilled|skills?|proficien|have|has|expert|background|hands-on|built|with)\b/.test(q)

  let best: { intent: Intent; score: number } | undefined
  for (const intent of intents) {
    if (intent.exclude?.test(q)) continue
    const score = intent.rules.reduce((sum, [re, w]) => sum + (re.test(q) ? w : 0), 0)
    if (score > 0 && (!best || score > best.score)) best = { intent, score }
  }

  if (asksAboutTech && tech && (!best || best.score < 9)) return techReply(tech.skill, tech.category)

  // "experience with <unknown tech>": be honest rather than inventing a skill
  const GENERIC = /^(any|some|a|an|the|her|his|experience|projects?|ai|cloud|devops|backend|front-?end|work|tech|technolog|skills?|it|that|this|them|more|something|anything)\b/
  const m1 = q.match(/(?:experience|familiar|know|knowledge|worked|skills?)\s+(?:with|in|on|of)\s+([a-z0-9+#.\-/ ]{2,30})/)
  const m2 = q.match(/(?:does|did|has|is|can)\s+(?:she|janisha)\s+(?:know|use|used|have|work with|worked with|good (?:at|with)|experienced (?:in|with)|got)\s+([a-z0-9+#.\-/ ]{2,30})/)
  const cand = [m1, m2].find((m) => m && !GENERIC.test(m[1].trim()))
  const unknown = cand ? cand : null
  if (!tech && unknown && (!best || best.score < 7)) {
    return {
      intent: 'unknown-tech',
      text: `I don’t see **${unknown[1].trim()}** on Janisha’s skills list, so I can’t claim it. What she *does* list is Python, FastAPI, React, TypeScript, AI/LLM tooling, AWS, Azure and DevOps tools. You can check the full list, or ask her directly.`,
      actions: [section('skills', 'See all skills'), ...emailActions().slice(0, 1)],
      followUps: ['What technologies does she work with?', 'How can I contact her?'],
    }
  }

  if (best && best.score >= 4) return best.intent.reply(q)
  if (tech) return techReply(tech.skill, tech.category)
  if (best) return best.intent.reply(q)
  return fallback(question)
}

export function fallback(_q: string): AssistantReply {
  return {
    intent: 'fallback',
    text: 'Hmm, I’m not sure I have that in my notes. I stick to what’s on Janisha’s portfolio, so I’d rather not guess. I can help with her projects, skills, experience, certifications, education, resume or contact details:',
    actions: [section('contact', 'Ask her directly')],
    followUps: STARTERS.slice(0, 4),
  }
}

