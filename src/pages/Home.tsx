import { About } from '../components/sections/About'
import { Contact } from '../components/sections/Contact'
import { Credentials } from '../components/sections/Credentials'
import { Experience } from '../components/sections/Experience'
import { Hero } from '../components/sections/Hero'
import { TechMarquee } from '../components/fx/TechMarquee'
import { Projects } from '../components/sections/Projects'
import { Skills } from '../components/sections/Skills'

export function Home() {
  return (
    <main id="main">
      <Hero />
      <TechMarquee />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <Credentials />
      <Contact />
    </main>
  )
}
