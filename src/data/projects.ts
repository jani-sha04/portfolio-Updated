import type { Project } from '../types'

/**
 * Centralized project data. Every claim here was checked against the project's source or docs.
 * Do NOT add metrics (accuracy, users, speed-ups) unless you have measured them.
 */
export const projects: Project[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: 'fortivex-ai-voice-agent',
    name: 'Fortivex AI Voice Agent',
    category: 'Conversational AI · Voice · RAG',
    period: 'Built as a technical assignment',
    domains: ['ai', 'backend'],
    tagline: 'A voice sales agent that answers from a knowledge base, qualifies leads and books demos.',
    summary:
      'An AI-powered voice sales agent that talks to visitors by voice or text, retrieves answers from a RAG knowledge base, scores leads, books appointments and summarises each call.',
    tags: ['Python', 'FastAPI', 'React', 'Gemini', 'RAG', 'Whisper', 'Piper', 'ChromaDB', 'SQLite'],
    visual: 'voice',
    contribution:
      'The FastAPI backend and its SQLAlchemy models, the RAG knowledge pipeline on ChromaDB, Gemini tool-calling and lead scoring, the Whisper and Piper voice flow, and the React dashboard.',
    github: 'https://github.com/jani-sha04/Fortivex_AI_Voice_Agent',
    caseStudy: {
      problem: [
        'B2B sales teams spend a large share of their time on repetitive work: answering the same product questions, qualifying inbound leads, scheduling demos and writing follow-up notes.',
        'The goal of this project was to show how a conversational agent could take on that first-line work by voice, while staying grounded in a company’s own documents instead of improvising answers.',
      ],
      solution: [
        'Fortivex is an autonomous sales voice agent. A visitor speaks or types; the agent transcribes the speech, retrieves relevant passages from an uploaded knowledge base, and replies with Gemini, which can also call tools to check availability and book an appointment.',
        'Around the conversation sits a full application: a lead list with transparent scoring, appointment management, a knowledge-base manager, call history with summaries and sentiment, and an analytics dashboard. A demo company (NovaTech Solutions) is configurable, and a demo mode lets the app run without an API key.',
      ],
      architecture: {
        caption:
          'React talks to a FastAPI backend over REST. The backend orchestrates speech, retrieval and generation services and persists application data in SQLite.',
        layers: [
          {
            label: 'Client',
            nodes: [
              { name: 'React + Vite', note: 'Dashboard, Agent, Leads, Knowledge, Appointments, Call History, Settings' },
            ],
          },
          {
            label: 'API layer',
            nodes: [
              {
                name: 'FastAPI',
                note: 'Route modules for agent, voice, knowledge, leads, appointments, conversations and dashboard',
              },
            ],
          },
          {
            label: 'AI & voice services',
            nodes: [
              { name: 'Whisper (whisper.cpp)', note: 'Speech-to-text' },
              { name: 'RAG engine', note: 'ChromaDB + sentence-transformer embeddings' },
              { name: 'Gemini', note: 'Responses, tool calls, summaries, sentiment' },
              { name: 'Piper', note: 'Text-to-speech' },
            ],
          },
          {
            label: 'Data',
            nodes: [
              { name: 'SQLite + SQLAlchemy', note: 'Conversations, leads, appointments, knowledge records' },
              { name: 'ChromaDB', note: 'Vector store for knowledge chunks' },
            ],
          },
        ],
      },
      stack: [
        { group: 'Backend', items: ['Python 3.12', 'FastAPI', 'SQLAlchemy', 'Pydantic v2', 'Uvicorn'] },
        { group: 'Frontend', items: ['React 18', 'Vite', 'Tailwind CSS', 'Recharts', 'React Router'] },
        { group: 'AI & voice', items: ['Gemini API', 'RAG', 'ChromaDB', 'Sentence Transformers', 'Whisper', 'Piper TTS'] },
        { group: 'Data', items: ['SQLite', 'ChromaDB'] },
      ],
      workflow: [
        { title: 'Visitor speaks or types', body: 'The Agent page records audio in the browser or accepts typed text.' },
        { title: 'Speech is transcribed', body: 'Audio is sent to the voice route and transcribed locally with Whisper.' },
        { title: 'Knowledge is retrieved', body: 'The agent queries ChromaDB for passages relevant to the question so the answer is grounded in uploaded documents.' },
        { title: 'Gemini responds and calls tools', body: 'Gemini composes the reply and can call functions such as listing open slots and booking an appointment.' },
        { title: 'Lead and sentiment are captured', body: 'Contact details and qualification signals are stored as a lead, with sentiment analysed from the conversation.' },
        { title: 'Reply is spoken back', body: 'Piper converts the response to audio that the browser plays.' },
        { title: 'Call is summarised', body: '“End & Summarize” generates a call summary that appears in Call History alongside the transcript.' },
      ],
      challenges: [
        {
          title: 'Orchestrating a multi-stage voice pipeline',
          body: 'Speech-to-text, retrieval, generation and text-to-speech each have different latency and failure modes. They had to be wired together behind clean service boundaries so a failure in one stage is handled rather than breaking the conversation.',
        },
        {
          title: 'Keeping answers grounded',
          body: 'RAG over uploaded PDF and text documents keeps responses tied to the company’s own material instead of the model’s general knowledge.',
        },
        {
          title: 'Letting the model take real actions',
          body: 'Function calling lets the agent check availability and book appointments. Conflict prevention lives in the backend, so the model can’t double-book a slot.',
        },
        {
          title: 'Running locally with honest limits',
          body: 'Whisper and Piper run on-device, which keeps voice processing local but needs setup scripts. Transcription is batch rather than real-time streaming, a limitation documented in the repository.',
        },
      ],
      implementation: [
        { title: 'Modular backend', body: 'Seven route modules and four services (agent, Gemini, RAG, voice), with SQLAlchemy models for conversations, leads, appointments, knowledge and sessions, and Pydantic v2 schemas.' },
        { title: 'Knowledge management', body: 'Documents are uploaded through the API, validated for type and size, chunked, embedded and stored in ChromaDB.' },
        { title: 'Transparent lead scoring', body: 'Structured Gemini output produces a lead qualification that is stored with the lead so scores can be inspected.' },
        { title: 'Demo mode and safety', body: 'Demo mode runs without an API key. Gemini access stays backend-only and secrets live in environment files that are not committed.' },
        { title: 'Tests and setup scripts', body: 'API tests with pytest, plus scripts to set up Whisper and Piper and seed sample data.' },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'self-healing-web-server',
    name: 'Self-Healing Web Server',
    category: 'DevOps · Infrastructure Automation · System Reliability',
    domains: ['devops', 'cloud', 'backend'],
    tagline: 'Monitors a web server, detects failure and restores service automatically, without restart loops.',
    summary:
      'A DevOps project that provisions a server with Terraform, configures it with Ansible, monitors it with Nagios and a FastAPI monitor, and recovers it with a guarded Bash script, all visible on a live dashboard.',
    tags: ['Terraform', 'Ansible', 'Nagios', 'Nginx', 'Bash', 'FastAPI', 'React', 'AWS EC2'],
    visual: 'heal',
    contribution:
      'The Terraform infrastructure, Ansible roles, Nagios configuration, the guarded Bash recovery script, the FastAPI control plane and the React dashboard.',
    githubNote: 'Repository not published yet. Add the link in src/data/projects.ts when it is.',
    caseStudy: {
      problem: [
        'When a web server goes down, detection and recovery done by hand increase downtime and mean time to recovery. Naive “restart if down” scripts can also create infinite restart loops.',
        'This project asks: how do you detect a failure quickly, recover safely, prove that service was restored, and keep a record of what happened?',
      ],
      solution: [
        'Terraform describes an AWS EC2 instance and security group. Ansible roles configure Nginx, Nagios Core, the recovery tooling and a FastAPI control plane on it.',
        'Two watchers look at the server: Nagios checks HTTP and the Nginx process and triggers an event handler, and the FastAPI monitor probes the target and can also trigger recovery. Both route to one allowlisted script, recovery.sh, which takes a lock, respects a cooldown, retries up to three times and only reports success after HTTP 200 is confirmed.',
        'Every incident, recovery attempt and host metric is stored in SQLite and streamed to a React dashboard over WebSockets.',
      ],
      architecture: {
        caption:
          'The five stages of the self-healing loop, with the verification status of each component taken from the project’s source and docs.',
        layers: [
          {
            label: '1 · Infrastructure',
            nodes: [
              { name: 'Terraform', note: 'aws_instance + security group; fmt and validate passed', status: 'verified' },
              { name: 'Ansible roles', note: 'common, nginx, nagios, app, recovery', status: 'configured' },
            ],
          },
          {
            label: '2 · Monitoring',
            nodes: [
              { name: 'Nagios Core', note: 'HTTP, Nginx process and API checks defined', status: 'configured' },
              { name: 'FastAPI monitor', note: 'HTTP + PID probes, psutil metrics', status: 'tested' },
            ],
          },
          {
            label: '3 · Failure detection',
            nodes: [
              { name: 'Event handler guard', note: 'Ignores OK, waits on SOFT states, acts on CRITICAL', status: 'tested' },
              { name: 'Incident record', note: 'CRITICAL incident opened in SQLite', status: 'tested' },
            ],
          },
          {
            label: '4 · Recovery automation',
            nodes: [
              { name: 'recovery.sh', note: 'Lock · cooldown · max 3 attempts · allowlisted restart', status: 'tested' },
            ],
          },
          {
            label: '5 · Service restoration',
            nodes: [
              { name: 'Verify HTTP 200 + PID', note: 'Incident marked RECOVERED, result logged', status: 'tested' },
              { name: 'React dashboard', note: 'Live timeline over WebSocket', status: 'tested' },
            ],
          },
        ],
      },
      stack: [
        { group: 'Infrastructure & config', items: ['Terraform', 'Ansible', 'AWS EC2', 'Ubuntu 22.04'] },
        { group: 'Monitoring & serving', items: ['Nagios Core', 'Nginx', 'psutil'] },
        { group: 'Automation', items: ['Bash (recovery.sh, health_check.sh)', 'Python (demo_httpd.py)'] },
        { group: 'Control plane', items: ['Python 3.12', 'FastAPI', 'SQLAlchemy', 'SQLite', 'WebSockets', 'PyJWT'] },
        { group: 'Dashboard', items: ['React 18', 'Vite', 'Tailwind CSS', 'Recharts'] },
      ],
      workflow: [
        { title: 'Health is probed continuously', body: 'The FastAPI monitor checks the process and HTTP /health every few seconds; Nagios runs its own HTTP and process checks each minute.' },
        { title: 'A failure is confirmed', body: 'Nagios needs three failed checks before a state is HARD CRITICAL. The event handler ignores OK states and waits during SOFT states to avoid reacting to a blip.' },
        { title: 'An incident is opened', body: 'A CRITICAL incident is written to SQLite and a WebSocket alert is pushed to the dashboard.' },
        { title: 'Recovery runs under guard rails', body: 'recovery.sh takes an atomic lock, checks the cooldown, then restarts the service with an allowlisted command, up to three attempts.' },
        { title: 'Restoration is verified', body: 'The script waits for initialisation, then confirms both the process and HTTP 200 before reporting success.' },
        { title: 'The outcome is recorded', body: 'A structured line goes to recovery.log, the incident becomes RECOVERED and the dashboard timeline updates.' },
      ],
      challenges: [
        {
          title: 'Avoiding restart storms',
          body: 'A lock prevents concurrent recoveries, a cooldown prevents repeated restarts in quick succession, and a retry cap stops infinite loops.',
        },
        {
          title: 'Keeping automation least-privilege',
          body: 'The API never runs arbitrary shell strings. It invokes an allowlisted script with shell=False, and the sudoers rule is limited to controlling Nginx.',
        },
        {
          title: 'Being honest about what is monitored',
          body: 'Without a live Nagios daemon the dashboard reports NOT CONFIGURED instead of faking a green status. Real status.dat parsing is used when Nagios is present.',
        },
        {
          title: 'Demonstrating it without cloud credentials',
          body: 'A local demo mode uses a real Python HTTP server with a PID file and /health endpoint, so the full detect-and-recover loop can be exercised on a laptop.',
        },
      ],
      implementation: [
        { title: 'Terraform', body: 'EC2 with IMDSv2 enforced, encrypted gp3 root volume, and a security group whose SSH CIDR is validated to reject 0.0.0.0/0.' },
        { title: 'Ansible', body: 'Modular playbooks (install_nginx, deploy_app, install_nagios, configure_recovery) plus a site.yml, organised into five roles.' },
        { title: 'Nagios', body: 'commands.cfg, hosts.cfg, services.cfg and an event handler (recover_nginx.sh) with least-privilege sudoers rules.' },
        { title: 'Control plane', body: 'FastAPI routers for auth, health, monitoring, incidents, recovery, simulation, logs and settings; JWT auth with admin/viewer roles and an audit log.' },
        { title: 'Dashboard', body: 'React + Recharts view of health, incidents, metrics and a failure-simulation page with a live WebSocket timeline.' },
      ],
      verification: {
        heading: 'Testing and verified results',
        intro:
          'Only what is evidenced in the project’s source and docs is claimed. Statuses below are explicit about what was configured, what was tested, and what has no recorded evidence.',
        rows: [
          { area: 'Backend test suite', status: 'tested', note: '8 pytest tests passed (health, auth/RBAC, Nagios parser, failure and incident creation, recovery, retry and cooldown limits, API integration, WebSocket).' },
          { area: 'recovery.sh guard rails', status: 'tested', note: 'Retry limit (exit 1) and cooldown guard (exit 3, SKIPPED_COOLDOWN) exercised by tests.' },
          { area: 'Nagios event handler logic', status: 'tested', note: 'Observed output: OK states ignored; CRITICAL SOFT attempt 1 waits for confirmation.' },
          { area: 'End-to-end loop (local demo)', status: 'tested', note: 'Run against a local demo HTTP target: server stopped, incident opened, auto-recovered and HTTP 200 restored (7 s in that single run). A demonstration, not a benchmark.' },
          { area: 'Terraform configuration', status: 'verified', note: 'terraform fmt -check and terraform validate succeeded. Applying it to a live AWS account is not recorded in the docs.' },
          { area: 'Ansible playbooks and roles', status: 'configured', note: 'Present in source. A run against a live EC2 host is not recorded in the docs.' },
          { area: 'Nagios Core on a live host', status: 'configured', note: 'Config files are written and the dashboard supports real status.dat. In local demo mode Nagios reports NOT CONFIGURED.' },
          { area: 'Nginx as the recovered service', status: 'configured', note: 'Supported and configured for EC2; the local demo used a Python demo server in its place.' },
          { area: 'Public repository', status: 'missing', note: 'No public GitHub repository was found for this project at the time of writing.' },
        ],
        footnote:
          'Status key: Test-verified = exercised by tests or a recorded run. Verified in source = confirmed by validation or inspection. Configured = implemented in files but no live run recorded. Not documented = no evidence found.',
      },
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'the-research-desk',
    name: 'The Research Desk',
    category: 'AI Agent · Multi-step Workflow',
    period: 'Jun 2026 – Jul 2026',
    domains: ['ai', 'backend'],
    tagline: 'An investment research agent that turns a company name into an INVEST, WATCH or PASS verdict with reasoning.',
    summary:
      'A LangGraph.js agent that searches the live web, runs separate analysis steps for business, financials, sentiment and risk, then an “investment committee” step issues a verdict with confidence, thesis and risks.',
    tags: ['TypeScript', 'Next.js', 'LangGraph.js', 'LLMs', 'Tavily API', 'Zod'],
    visual: 'agent',
    contribution:
      'The LangGraph.js agent graph and Zod schemas, the Tavily search layer, and the memo-style Next.js interface.',
    github: 'https://github.com/jani-sha04/ai-investment-research-agent',
    live: 'https://the-research-desk.vercel.app',
    caseStudy: {
      problem: [
        'Researching a company properly means reading about its business, recent numbers, news sentiment, competitors and risks, then weighing them against each other. Done manually it is slow, and a plain LLM answer can be stale or unverifiable.',
        'The assignment (InsideIIM × Altuni AI Labs) was to build an agent that researches a company and decides whether to invest, with the reasoning visible.',
      ],
      solution: [
        'You enter a company name. A LangGraph.js agent runs four targeted web searches through the Tavily API, then passes the results through five reasoning steps, each producing structured output validated with Zod.',
        'The result is rendered as an analyst’s memo: a verdict (INVEST, WATCH or PASS), a confidence score, the investment thesis, key drivers, risks to monitor and links to every source used.',
      ],
      architecture: {
        caption:
          'The browser calls a Next.js API route, which invokes a LangGraph StateGraph. A single shared state object flows through each node.',
        layers: [
          { label: 'Client', nodes: [{ name: 'Next.js page', note: 'Ledger-style input, step-by-step loading, memo-style result' }] },
          { label: 'API route', nodes: [{ name: '/api/research', note: 'Node runtime, runs the agent' }] },
          {
            label: 'LangGraph.js agent',
            nodes: [
              { name: 'gatherResearch', note: '4 parallel Tavily searches, de-duplicated by URL' },
              { name: 'analyzeOverview → analyzeFinancials', note: 'Structured LLM output per step' },
              { name: 'analyzeSentiment → assessRisks', note: 'Risk step sees earlier outputs' },
              { name: 'makeDecision', note: 'Verdict, confidence, thesis, drivers' },
            ],
          },
          {
            label: 'Providers',
            nodes: [
              { name: 'Tavily Search API', note: 'Live web context' },
              { name: 'LLM provider', note: 'Swappable via environment config' },
            ],
          },
        ],
      },
      stack: [
        { group: 'Frontend & API', items: ['TypeScript', 'Next.js (App Router)', 'React', 'Tailwind CSS'] },
        { group: 'Agent', items: ['LangGraph.js', 'LangChain provider packages', 'Zod structured output'] },
        { group: 'AI & data', items: ['LLMs (Anthropic or OpenAI)', 'Tavily Search API'] },
        { group: 'Deployment', items: ['Vercel'] },
      ],
      workflow: [
        { title: 'Gather research', body: 'Four searches cover business overview, financials, recent news, and competitors and risks. Results are de-duplicated by URL.' },
        { title: 'Analyse the business', body: 'An LLM extracts a structured company overview grounded only in what the searches returned.' },
        { title: 'Assess financials', body: 'A separate step builds a financial snapshot from the research packet.' },
        { title: 'Read sentiment and momentum', body: 'News and signals are summarised into a structured sentiment read.' },
        { title: 'Evaluate risk', body: 'The risk step sees the overview, financials and sentiment, so it reasons with full context.' },
        { title: 'Decide', body: 'A final committee step weighs everything and returns INVEST, WATCH or PASS with confidence, thesis and key drivers.' },
      ],
      challenges: [
        {
          title: 'Coherence versus latency',
          body: 'The steps run sequentially and later nodes see earlier outputs. That costs extra latency (five LLM calls per run) but avoids five analysts who never talk to each other.',
        },
        {
          title: 'Grounding in fresh data',
          body: 'For an invest-or-pass question stale knowledge is risky, so every run searches the live web and the model is instructed to reason over those results.',
        },
        {
          title: 'Reliable, typed model output',
          body: 'Each node returns a Zod-validated object via structured output, so the graph never has to parse free text and the UI can trust the shape.',
        },
        {
          title: 'Provider flexibility',
          body: 'An LLM provider layer lets the same graph run on different providers by changing environment configuration.',
        },
      ],
      implementation: [
        { title: 'Shared graph state', body: 'A single Annotation.Root state flows through every node; each node returns a partial update, the pattern LangGraph.js is designed for.' },
        { title: 'Schemas', body: 'Zod schemas define the overview, financial snapshot, sentiment, risk assessment and decision.' },
        { title: 'Search layer', body: 'The Tavily REST API is called directly with four distinct queries per company.' },
        { title: 'Memo-style UI', body: 'Hand-built with Tailwind: a verdict stamp, confidence bar, and source links, designed around an analyst’s desk rather than a generic dashboard.' },
        { title: 'Scope note', body: 'Output is a demonstration of an agent workflow, not financial advice.' },
      ],
    },
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'resumatch',
    name: 'ResuMatch',
    category: 'Cloud Platform · Resume–Job Matching',
    period: 'Mar 2026 – Apr 2026',
    domains: ['cloud', 'backend'],
    tagline: 'A cloud-based platform that automates candidate-to-job fit analysis.',
    summary:
      'A resume matching platform with a FastAPI backend, an AWS-based cloud architecture (Lambda, Cognito, DynamoDB) and a responsive React frontend.',
    tags: ['Python', 'FastAPI', 'React', 'AWS Lambda', 'Cognito', 'DynamoDB'],
    visual: 'cloud',
    contribution:
      'The FastAPI REST API, the scikit-learn matching service, the React frontend, PDF export, the Telegram client and the Docker setup.',
    github: 'https://github.com/jani-sha04/ResuMatch',
    live: 'https://resumatch-olive.vercel.app',
    caseStudy: {
      problem: [
        'Screening resumes against a job description is repetitive, and candidates rarely know which of the job’s requirements their resume fails to show.',
        'ResuMatch automates the fit analysis: compare a resume with a job description, surface the overlap and the gaps, and suggest how to close them.',
      ],
      solution: [
        'Users upload a resume and a job description (as a file or pasted text). The backend extracts text, compares the two using TF-IDF vectors and cosine similarity, extracts keywords, finds missing skills and returns prioritised suggestions. An LLM service can rewrite the resume for the role.',
        'The system is built as a cloud application: React for the interface, FastAPI REST APIs for the logic, AWS Lambda for serverless backend components, AWS Cognito for authentication and DynamoDB for storage.',
      ],
      architecture: {
        caption:
          'How the pieces work together: the React app authenticates the user with Cognito, calls the FastAPI-based API running on serverless compute, and the results are persisted in DynamoDB.',
        layers: [
          { label: 'Frontend', nodes: [{ name: 'React app', note: 'Responsive UI: upload, results dashboard, history' }] },
          { label: 'Authentication', nodes: [{ name: 'AWS Cognito', note: 'Sign-up, sign-in and tokens for API calls' }] },
          {
            label: 'Backend',
            nodes: [
              { name: 'FastAPI REST API', note: 'Analyse, history and export endpoints' },
              { name: 'AWS Lambda', note: 'Serverless backend components' },
            ],
          },
          {
            label: 'Matching engine',
            nodes: [
              { name: 'Text extraction', note: 'PDF and DOCX' },
              { name: 'TF-IDF + cosine similarity', note: 'Match score and keyword gaps' },
              { name: 'LLM suggestions', note: 'Prioritised improvements and rewrite' },
            ],
          },
          { label: 'Storage', nodes: [{ name: 'Amazon DynamoDB', note: 'Low-latency storage for analyses and history' }] },
        ],
      },
      stack: [
        { group: 'Backend', items: ['Python', 'FastAPI', 'pdfplumber', 'python-docx', 'scikit-learn', 'ReportLab'] },
        { group: 'Frontend', items: ['React', 'Vite', 'Tailwind CSS'] },
        { group: 'Cloud', items: ['AWS Lambda', 'AWS Cognito', 'Amazon DynamoDB'] },
        { group: 'AI', items: ['LLM integration (Anthropic / OpenAI, with a mock fallback)'] },
      ],
      workflow: [
        { title: 'Sign in', body: 'The user authenticates through AWS Cognito before using the app.' },
        { title: 'Upload', body: 'A resume (PDF or DOCX) and a job description (file or text) are submitted to the REST API.' },
        { title: 'Extract and compare', body: 'Text is extracted, vectorised with TF-IDF and compared with cosine similarity to produce a match score.' },
        { title: 'Find gaps', body: 'Resume and job keywords are compared to list missing skills.' },
        { title: 'Suggest', body: 'An LLM generates prioritised suggestions and can rewrite the resume for the role.' },
        { title: 'Store and revisit', body: 'Results are saved so past analyses can be reloaded from history, and PDF export is available in three templates.' },
      ],
      challenges: [
        {
          title: 'Turning documents into comparable data',
          body: 'Resumes arrive as PDF or DOCX with inconsistent structure, so reliable text extraction came before any scoring.',
        },
        {
          title: 'Explainable matching',
          body: 'TF-IDF with cosine similarity plus an explicit keyword diff gives a score users can reason about, rather than an opaque number.',
        },
        {
          title: 'Designing for the cloud',
          body: 'Separating authentication, compute and storage into managed AWS services keeps the API stateless and the data layer independent.',
        },
        {
          title: 'Working without an LLM key',
          body: 'The LLM service tries providers in order and falls back to mock responses so the app remains usable in development.',
        },
      ],
      implementation: [
        { title: 'REST API', body: 'FastAPI endpoints for analysis, history lookup and PDF generation, with Pydantic models for validation.' },
        { title: 'NLP service', body: 'TF-IDF vectorisation, cosine similarity and keyword extraction in scikit-learn.' },
        { title: 'Frontend', body: 'React + Tailwind with drag-and-drop upload, a results dashboard, history, dark mode and a mobile-friendly layout.' },
        { title: 'Extras', body: 'Role-specific optimisation (SDE, data analyst, DevOps and others), three PDF export templates and a Telegram bot client.' },
        { title: 'Deployment', body: 'Docker and docker-compose for local full-stack runs; the frontend is deployed on Vercel.' },
      ],
    },
  },
]

export const getProject = (slug: string) => projects.find((p) => p.slug === slug)
