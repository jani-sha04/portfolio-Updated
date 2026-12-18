# Chinni Janisha: Portfolio

React 19 + TypeScript + Vite + Tailwind CSS v4 + Motion. An immersive, interactive portfolio: an animated portrait
stage, custom cursor, editorial project showcase, floating technology constellations, dark/light themes, case-study
pages, an "engineering world" explorer, and **Janisha's AI Assistant** (a glass-orb companion that works fully
offline from a local knowledge base and can optionally use an LLM through a serverless route).

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
```

## Quality checks and production build

```bash
npm run typecheck    # tsc -b
npm run lint         # oxlint
npm test             # vitest: assistant intent engine (66 tests)
npm run build        # generates api/_knowledge.txt, type-checks, builds to dist/
npm run preview      # serve dist/ locally
```

## Deploy on Vercel

1. Push the folder to a Git repo and import it in Vercel (framework preset: **Vite**; build `npm run build`, output `dist`).
2. `vercel.json` already contains the SPA rewrite (deep links like `/projects/resumatch` work on reload), asset caching, and the `/api/chat` function config.
3. Optional environment variables (Project → Settings → Environment Variables). None are required for the site to work:

| Variable | Where | Purpose |
|---|---|---|
| `VITE_CONTACT_ENDPOINT` | build time, public | URL of a form service (e.g. a Formspree endpoint). Without it the contact form opens a pre-filled email draft and says so; it never claims a message was "sent". |
| `VITE_ASSISTANT_API_URL` | build time, public | Set to `/api/chat` to turn on live-AI answers. Without it the assistant runs on the local knowledge base only. |
| `ANTHROPIC_API_KEY` | **server only** | Key used by `api/chat.ts`. Never prefixed with `VITE_`, never sent to the browser. |
| `ASSISTANT_MODEL` | server only | Overrides the default model (`claude-haiku-5-5`). |

If the AI route fails (no key, rate limit, upstream error, network), the assistant says so and answers from the
local knowledge base. It never presents a failed API call as a success.

## Where to edit your information

Everything personal lives in `src/data/`:

| File | Contents |
|---|---|
| `profile.ts` | Name, role, intro, links, nav items, About text, assistant name |
| `experience.ts` | Frugal Testing role. **Contains `TODO(Chinni)` placeholders** for joining date, summary, responsibilities, technologies |
| `projects.ts` | The four case studies, repo/live links, evidence/verification tables |
| `skills.ts` | Skill categories and evidence level (`built` / `certified` / `trained` / `familiar`) |
| `world.ts` | "Explore My Engineering World" domains |
| `credentials.ts` | Certifications (add `verifyUrl` to show a verify button), achievements, education |

Resume: replace `public/Chinni_Janisha_Resume.pdf` (keep the filename). The assistant's knowledge is generated from
these same data files, so editing them updates the chat too.

## Design and interaction notes

- **Hero portrait:** `public/images/janisha-1100.jpg` and `janisha-560.jpg` are straight resizes of the supplied photo (no edits). To change the photo, replace both files (keep the names) or edit `src/components/fx/PortraitStage.tsx`.
- **Orbiting / floating tech:** real brand marks come from `simple-icons` (see `src/lib/tech.tsx`). Where no official mark exists (AWS/Azure services, Whisper, Piper…) a neutral monogram is used instead of an invented logo.
- **Cursor:** custom dot + trailing ring, magnetic buttons, and a faint light trail (`src/components/fx/CustomCursor.tsx`). It only runs for fine pointers (mouse/trackpad); touch devices keep the normal cursor and interactions. Wrap an element in `<Magnetic>` to make it attract the cursor; add `data-cursor="project"` for the "View" ring.
- **Motion safety:** everything decorative is declared inside `prefers-reduced-motion: no-preference`; with reduced motion the page is static and fully readable. A footer toggle ("Pause background animation") lets any visitor stop orbits, floating items, the marquee and the particle field. Floating skill bubbles also hold still on hover/focus.
- **Project showcase:** `src/components/sections/ProjectShowcase.tsx` renders four different compositions (cycled by position). Each project's "What I built" line is `contribution` in `src/data/projects.ts`, derived from the source/docs. **Edit it if your role differs.**
- **Assistant orb:** `src/components/assistant/AssistantAvatar.tsx` + the `.orb-*` rules in `src/index.css`. The greeting lives in `src/lib/assistant.ts` (`GREETING`).

## Notes

- Colours and theme tokens: `src/index.css`. Dark and light are designed independently.
- The theme is applied by an inline script in `index.html` before first paint (no flash). It follows the OS until the visitor toggles it.
- `og:image` and `sitemap.xml` are not included because the final domain isn't known. Add them once deployed.
