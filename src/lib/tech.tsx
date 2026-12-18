import {
  siAnsible,
  siC,
  siCplusplus,
  siCss,
  siDocker,
  siFastapi,
  siGit,
  siGithub,
  siGnubash,
  siGooglegemini,
  siHtml5,
  siJira,
  siLangchain,
  siLinux,
  siMysql,
  siNextdotjs,
  siNginx,
  siOpenjdk,
  siPython,
  siReact,
  siSqlite,
  siTerraform,
  siTypescript,
  siVite,
  type SimpleIcon,
} from 'simple-icons'

/**
 * Brand icons come from the `simple-icons` set (authentic marks). Where no official mark is available
 * (AWS/Azure services, Whisper, Piper, ChromaDB, concepts like RAG) a neutral monogram tile is shown
 * instead of an invented logo.
 */
const icons: Record<string, SimpleIcon> = {
  Python: siPython,
  'C++': siCplusplus,
  C: siC,
  Java: siOpenjdk,
  FastAPI: siFastapi,
  React: siReact,
  TypeScript: siTypescript,
  'Next.js': siNextdotjs,
  HTML: siHtml5,
  CSS: siCss,
  Gemini: siGooglegemini,
  'LangGraph.js': siLangchain,
  Terraform: siTerraform,
  Ansible: siAnsible,
  Nginx: siNginx,
  Docker: siDocker,
  Git: siGit,
  GitHub: siGithub,
  'Linux/Unix': siLinux,
  Bash: siGnubash,
  'Bash scripting': siGnubash,
  SQLite: siSqlite,
  MySQL: siMysql,
  Jira: siJira,
  Vite: siVite,
}

const glyphs: Record<string, string> = {
  AWS: 'AWS',
  EC2: 'EC2',
  Lambda: 'λ',
  S3: 'S3',
  IAM: 'IAM',
  CloudFormation: 'CF',
  CloudFront: 'CDN',
  Cognito: 'Co',
  DynamoDB: 'DDB',
  'Microsoft Azure': 'Az',
  'Azure Virtual Machines': 'VM',
  'Azure Storage': 'St',
  'Azure IAM': 'ID',
  'OCI Foundations': 'OCI',
  Nagios: 'Ng',
  'CI/CD': 'CI',
  'Infrastructure as Code': 'IaC',
  'REST APIs': 'API',
  'LLM integration': 'LLM',
  RAG: 'RAG',
  'AI agent workflows': 'AI',
  Whisper: 'W',
  Piper: 'Pi',
  ChromaDB: 'Cr',
  'MS Project': 'MP',
  'Tavily API': 'Tv',
  Zod: 'Z',
}

function luminance(hex: string) {
  const c = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

/** A brand mark (or a monogram when none exists). Colour adapts so dark marks stay visible in dark mode. */
export function TechMark({ name, size = 22, className = '' }: { name: string; size?: number; className?: string }) {
  const icon = icons[name]
  if (icon) {
    const l = luminance(icon.hex)
    const color = l < 0.12 ? 'var(--ink)' : l > 0.8 ? 'color-mix(in srgb, #' + icon.hex + ' 55%, var(--ink))' : '#' + icon.hex
    return (
      <svg role="img" aria-hidden width={size} height={size} viewBox="0 0 24 24" className={className} style={{ color }} fill="currentColor">
        <path d={icon.path} />
      </svg>
    )
  }
  // small inline uses (chips) skip the monogram: it would be illegible, and the label already names the tech
  if (size < 20) return null
  const g = glyphs[name] ?? name.slice(0, 2)
  return (
    <span
      aria-hidden
      className={`inline-grid place-items-center font-mono font-semibold leading-none text-brand ${className}`}
      style={{ width: size, height: size, fontSize: size * (g.length > 2 ? 0.34 : 0.46), letterSpacing: '-0.04em' }}
    >
      {g}
    </span>
  )
}
