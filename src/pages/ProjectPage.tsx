import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Info } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ArchitectureDiagram } from '../components/ui/ArchitectureDiagram'
import { EvidenceBadge } from '../components/ui/EvidenceBadge'
import { GithubIcon } from '../components/ui/icons'
import { Reveal } from '../components/ui/Reveal'
import { ProjectVisual } from '../components/visuals/ProjectVisual'
import { getProject, projects } from '../data/projects'
import { usePageMeta } from '../hooks/usePageMeta'
import { useGoTo } from '../lib/navigation'
import { NotFound } from './NotFound'

function Block({ n, id, title, children }: { n: string; id: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t border-line py-10 first:border-t-0 sm:py-12">
        <h2 id={`${id}-h`} className="mb-6 flex items-baseline gap-3 text-[1.5rem] font-semibold sm:text-[1.75rem]">
          <span className="font-mono text-sm font-normal text-brand">{n}</span>
          {title}
        </h2>
        {children}
      </section>
    </Reveal>
  )
}

export function ProjectPage() {
  const { slug } = useParams()
  const project = slug ? getProject(slug) : undefined
  const { goToSection } = useGoTo()
  usePageMeta(project?.name, project?.summary)
  if (!project) return <NotFound />

  const cs = project.caseStudy
  const idx = projects.findIndex((p) => p.slug === project.slug)
  const next = projects[(idx + 1) % projects.length]
  const hasVerify = !!cs.verification

  const toc = [
    ['problem', 'Problem'],
    ['solution', 'Solution'],
    ['architecture', 'Architecture'],
    ['stack', 'Tech stack'],
    ['workflow', 'Workflow'],
    ['challenges', 'Challenges'],
    ['implementation', 'Implementation'],
    ...(hasVerify ? [['verification', 'Testing & results']] : []),
    ['links', 'Links'],
  ]
  const num = (i: number) => String(i + 1).padStart(2, '0')

  return (
    <main id="main" className="pb-10 pt-24 sm:pt-28">
      <div className="container-x">
        <a
          href="/#projects"
          onClick={(e) => {
            e.preventDefault()
            goToSection('projects')
          }}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-mute hover:text-ink"
        >
          <ArrowLeft size={16} aria-hidden /> All projects
        </a>

        <header className="mt-4 grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <div>
            <p className="eyebrow">{project.category}</p>
            <h1 className="mt-3 text-[clamp(2rem,5vw,3.4rem)] font-bold tracking-[-0.03em]">{project.name}</h1>
            <p className="mt-4 max-w-xl text-lg text-mute">{project.tagline}</p>
            {project.period && <p className="mt-3 font-mono text-xs text-faint">{project.period}</p>}
            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
              {project.tags.map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <GithubIcon size={16} /> View on GitHub <ArrowUpRight size={14} aria-hidden />
                </a>
              )}
              {project.live && (
                <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn">
                  <ExternalLink size={15} aria-hidden /> Live demo
                </a>
              )}
              {!project.github && project.githubNote && (
                <p className="flex items-start gap-2 rounded-xl border border-dashed border-[var(--line-strong)] px-3.5 py-2.5 text-sm text-mute">
                  <Info size={16} className="mt-0.5 shrink-0 text-faint" aria-hidden /> Repository not published yet.
                </p>
              )}
            </div>
          </div>
          <ProjectVisual kind={project.visual} className="mx-auto aspect-[294/196] w-full max-w-lg" />
        </header>

        <div className="mt-12 grid gap-10 xl:grid-cols-[13rem_1fr]">
          <nav aria-label="On this page" className="hidden xl:block">
            <ul className="sticky top-24 space-y-1 border-l border-line text-sm">
              {toc.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-mute transition-colors hover:border-brand hover:text-ink">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <Block n={num(0)} id="problem" title="Problem statement">
              <div className="max-w-3xl space-y-4 text-[1.02rem] leading-relaxed text-mute">
                {cs.problem.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Block>

            <Block n={num(1)} id="solution" title="Solution overview">
              <div className="max-w-3xl space-y-4 text-[1.02rem] leading-relaxed text-mute">
                {cs.solution.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Block>

            <Block n={num(2)} id="architecture" title="System architecture">
              <ArchitectureDiagram layers={cs.architecture.layers} caption={cs.architecture.caption} />
            </Block>

            <Block n={num(3)} id="stack" title="Technology stack">
              <div className="grid gap-4 sm:grid-cols-2">
                {cs.stack.map((g) => (
                  <div key={g.group} className="card p-5">
                    <h3 className="font-mono text-[0.7rem] uppercase tracking-widest text-faint">{g.group}</h3>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {g.items.map((i) => (
                        <li key={i} className="chip !text-ink">
                          {i}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Block>

            <Block n={num(4)} id="workflow" title="Workflow">
              <ol className="relative max-w-3xl space-y-5 border-l border-line pl-7">
                {cs.workflow.map((s, i) => (
                  <li key={s.title} className="relative">
                    <span className="absolute -left-[2.45rem] top-0 grid h-7 w-7 place-items-center rounded-full border border-line bg-[var(--canvas)] font-mono text-[0.7rem] text-brand">{i + 1}</span>
                    <h3 className="text-[1rem] font-semibold">{s.title}</h3>
                    <p className="mt-1 text-[0.95rem] leading-relaxed text-mute">{s.body}</p>
                  </li>
                ))}
              </ol>
            </Block>

            <Block n={num(5)} id="challenges" title="Key engineering challenges">
              <ul className="grid gap-4 sm:grid-cols-2">
                {cs.challenges.map((c) => (
                  <li key={c.title} className="card spot p-5">
                    <h3 className="text-[1rem] font-semibold">{c.title}</h3>
                    <p className="mt-2 text-[0.93rem] leading-relaxed text-mute">{c.body}</p>
                  </li>
                ))}
              </ul>
            </Block>

            <Block n={num(6)} id="implementation" title="Implementation details">
              <dl className="grid gap-x-8 gap-y-5 md:grid-cols-2">
                {cs.implementation.map((d) => (
                  <div key={d.title}>
                    <dt className="text-[0.98rem] font-semibold">{d.title}</dt>
                    <dd className="mt-1 text-[0.93rem] leading-relaxed text-mute">{d.body}</dd>
                  </div>
                ))}
              </dl>
            </Block>

            {cs.verification && (
              <Block n={num(7)} id="verification" title={cs.verification.heading}>
                <p className="mb-6 max-w-3xl text-[0.98rem] leading-relaxed text-mute">{cs.verification.intro}</p>
                <div className="card overflow-hidden">
                  <ul className="divide-y divide-[var(--line)]">
                    {cs.verification.rows.map((r) => (
                      <li key={r.area} className="grid gap-2 p-4 sm:grid-cols-[13rem_11.5rem_1fr] sm:items-start sm:gap-5 sm:p-5">
                        <p className="text-[0.93rem] font-semibold">{r.area}</p>
                        <div>
                          <EvidenceBadge status={r.status} />
                        </div>
                        <p className="text-[0.88rem] leading-relaxed text-mute">{r.note}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                {cs.verification.footnote && <p className="mt-4 max-w-3xl text-[0.82rem] text-faint">{cs.verification.footnote}</p>}
              </Block>
            )}

            <Block n={num(hasVerify ? 8 : 7)} id="links" title="GitHub & links">
              <div className="flex flex-wrap items-center gap-3">
                {project.github ? (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    <GithubIcon size={16} /> {project.github.replace('https://github.com/', '')}
                  </a>
                ) : (
                  <p className="max-w-xl text-[0.95rem] text-mute">
                    A public repository for this project hasn’t been published yet. The case study above reflects the project’s source and documentation.
                  </p>
                )}
                {project.live && (
                  <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn">
                    <ExternalLink size={15} aria-hidden /> {project.live.replace('https://', '')}
                  </a>
                )}
              </div>
            </Block>
          </div>
        </div>

        <Link to={`/projects/${next.slug}`} className="card spot group mt-6 flex items-center justify-between gap-4 p-5 sm:p-7">
          <span>
            <span className="block font-mono text-[0.7rem] uppercase tracking-widest text-faint">Next project</span>
            <span className="mt-1 block text-xl font-semibold">{next.name}</span>
            <span className="mt-1 block text-sm text-mute">{next.tagline}</span>
          </span>
          <ArrowRight size={22} aria-hidden className="shrink-0 text-brand transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </main>
  )
}
