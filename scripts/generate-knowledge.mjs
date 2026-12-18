// Renders the assistant's system prompt from the same data modules the site uses
// and writes it to api/_knowledge.txt for the serverless route. Runs automatically before `npm run build`.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
})
try {
  const mod = await server.ssrLoadModule('/src/lib/knowledge.ts')
  writeFileSync(new URL('../api/_knowledge.txt', import.meta.url), mod.SYSTEM_PROMPT + '\n')
  console.log('✓ api/_knowledge.txt generated (%d chars)', mod.SYSTEM_PROMPT.length)
} finally {
  await server.close()
}
