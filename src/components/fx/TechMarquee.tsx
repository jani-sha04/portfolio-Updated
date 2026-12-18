import { TechMark } from '../../lib/tech'

const tech = ['Python', 'FastAPI', 'React', 'TypeScript', 'Next.js', 'Gemini', 'LangGraph.js', 'Docker', 'Terraform', 'Ansible', 'Linux/Unix', 'Git', 'GitHub', 'SQLite', 'Bash', 'AWS', 'Microsoft Azure']

// Real commands and calls from her projects' stacks; decorative, not a claim about any metric.
const snippets = [
  'uvicorn app.main:app --reload',
  'terraform validate',
  'await graph.invoke({ company })',
  'ansible-playbook site.yml',
  'collection.query(query_texts=[q])',
  'curl -f http://localhost/health',
  'docker compose up --build',
  'recovery.sh --max-retries 3',
]

function Row({ children, reverse = false, d = 60 }: { children: React.ReactNode; reverse?: boolean; d?: number }) {
  return (
    <div className="marquee">
      <div className={`marquee-track ${reverse ? 'fx-marquee-rev' : 'fx-marquee'}`} style={{ ['--d' as string]: `${d}s` }}>
        {children}
        <div data-dup aria-hidden className="flex gap-4">
          {children}
        </div>
      </div>
    </div>
  )
}

/** A band between hero and about: real technology marks on one row, code snippets moving the other way. */
export function TechMarquee() {
  const marks = tech.map((t) => (
    <span key={t} className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-line px-4 py-2 text-[0.88rem] text-mute">
      <TechMark name={t} size={18} />
      {t}
    </span>
  ))
  const code = snippets.map((s) => (
    <code key={s} className="whitespace-nowrap font-mono text-[0.8rem] text-faint">
      <span className="text-brand">$ </span>
      {s}
    </code>
  ))
  return (
    <section aria-label="Technologies I work with" className="relative space-y-4 border-y border-line py-6">
      <Row d={70}>{marks}</Row>
      <Row reverse d={90}>
        {code}
      </Row>
    </section>
  )
}
