import { navItems, profile } from '../../data/profile'
import { useGoTo } from '../../lib/navigation'
import { MotionToggle } from '../fx/MotionToggle'
import { GithubIcon, LinkedinIcon } from '../ui/icons'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { goToSection } = useGoTo()
  return (
    <footer className="border-t border-line py-10">
      <div className="container-x flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold">{profile.name}</p>
          <p className="mt-1 text-sm text-faint">
            {profile.title} · {profile.company}
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-0 text-sm text-mute">
          {navItems.slice(1).map((n) => (
            <a
              key={n.id}
              href={`/#${n.id}`}
              onClick={(e) => {
                e.preventDefault()
                goToSection(n.id)
              }}
              className="inline-flex min-h-11 items-center hover:text-ink"
            >
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="btn !h-11 !w-11 !min-h-0 !p-0">
            <GithubIcon />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="btn !h-11 !w-11 !min-h-0 !p-0">
            <LinkedinIcon />
          </a>
        </div>
      </div>
      <div className="container-x mt-8 flex flex-wrap items-center justify-between gap-3 text-xs text-faint">
        <p>
          © {YEAR} {profile.name}. Built with React, TypeScript and Tailwind CSS.
        </p>
        <MotionToggle />
      </div>
    </footer>
  )
}
