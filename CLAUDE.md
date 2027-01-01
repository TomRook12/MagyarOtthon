# Magyar Otthon — Project Constitution

A family Hungarian language learning PWA. The goal is natural, daily language use between a parent and their children and partner, not academic study.

## What this app is

- Phrase-based lessons organised by daily-life situations (morning, outings, food, bedtime, etc.)
- Quiz engine that reinforces weak phrases and adapts to time of day
- Deployed as a mobile-first PWA to GitHub Pages; used offline
- Optional accounts on Supabase are being added (`docs/specs/accounts-and-sync.md`). The phone keeps the main copy, and every lesson must work signed out and offline

## What this app is not

- A general-purpose language course
- Dependent on a server or an account to teach a lesson
- Monetised (planned as a later step; needs its own spec)

## Key files

| Path | Purpose |
|------|---------|
| `src/App.jsx` | Screens, logic and old Word practice data (single file by design) |
| `src/content/` | The Path's lessons, data only. The app reads `path.mjs`, which loads later Stages when needed (ADR 0016); scripts read `index.mjs`. `stage-1.mjs` and `stage-2.mjs` are written by hand; `built/` is made from the drafts by `node scripts/build-lessons.mjs`, never by hand |
| `src/shared/` | Parts every screen shares: colours, wording, people, endings |
| `src/account/` | Progress merge rules, syncing, and the only file that calls Supabase. `npm run test:account` |
| `supabase/` | Database tables and access rules. `npm run test:db` must pass before they go live. Never put a secret key in the repo |
| `docs/curriculum/course-map/` | Every word and pattern of the eight Stages, and where it is taught. `node scripts/course-map.mjs` checks it |
| `docs/curriculum/lessons/` | Lesson drafts, one file per Level. `node scripts/design-check.mjs` holds them to every rule before review and build. Use the `lesson-builder` skill |
| `docs/app-map.md` | Compact structural reference — read before App.jsx for schemas, constants, section locations |
| `public/manifest.json` | PWA manifest |
| `art/` | Source of the pictures and icon: shared people (`cast.ts`), shared props (`props.ts`), one file per scene. Use the `scene-art` skill to draw |
| `art/sheet.webp` | Picture sheet of everything there is to reuse in a scene |
| `public/art/<art>/` | Scene pictures, one `.webp` per frame (ADR 0008). Drawn with anidoodle as an authoring tool only |
| `public/art/words/` | A picture per word with a `pic`: a close-up of a scene, or drawn alone in `art/wordPics.ts`. Written by the same command, never cropped by hand |
| `public/audio/<audio>/` | Line clips, one `.mp3` per line. Made by the `hungarian-voice` skill |
| `vite.config.js` | Build config; `base` must match GitHub Pages path |
| `docs/architecture.md` | Deeper architecture notes |
| `docs/conventions.md` | Coding standards |
| `docs/specs/` | One spec file per planned feature |
| `docs/decisions/` | Lightweight decision records |
| `docs/adr/` | Architecture decision records, numbered (see `docs/agents/domain.md`) |

## Working with Claude

1. **Before implementing a feature**, write a spec in `docs/specs/` using `_template.md` and get approval.
2. **Reference the spec** throughout implementation; check off tasks as they complete.
3. **Don't split `App.jsx`** into multiple files without a decision record in `docs/decisions/`.
4. **Don't add dependencies** without discussing trade-offs first; the app is intentionally zero-dependency beyond React and Vite. `@supabase/supabase-js` is the one approved exception (`docs/decisions/accounts-on-supabase.md`).
5. **After writing or changing any Hungarian**, run the `hungarian-teacher` skill. Nobody fluent checks this app, so the skill is the only review. `npm run validate:curriculum` fails while a drafted Level is unreviewed.
6. **Before reading `App.jsx`**, check `docs/app-map.md` for schemas, constants, and section banner names. To jump to a specific region, `Grep` the banner text listed there rather than reading the whole file.

## Deploy

```bash
# Merging to main deploys, via .github/workflows/deploy.yml
```

Vercel is for testing only: it builds the `preview` branch against the test database. Use the `test-site` skill to decide
when a change needs it, and to push there. Don't push there otherwise.

## Sub-agents

Specialised read-only sub-agents live in `.claude/agents/`. Launch them via the `Agent` tool (`subagent_type: "<name>"`) when you need focused work without bloating the main context. They complement the existing skills in `.claude/skills/`.

| Agent | When to use |
|-------|-------------|
| `lesson-scout` | Searching `LESSONS[]` for existing phrases, ids, phases, or patterns without reading all of `App.jsx` |
| `spec-scout` | Reporting on `docs/specs/` status — "what's approved but unstarted?", "what ids does spec X reserve?" (read-only counterpart to the `spec-tracker` skill) |
| `convention-reviewer` | Reviewing `git diff` against the hard rules in this file and `docs/conventions.md` before committing or pushing |
| `quiz-engine-explorer` | Explaining or debugging `getDailyFocus`, `generateQuestions`, `TIME_TAGS`, and the six quiz types with file:line citations |

All four are read-only. Drawing or fixing scene pictures stays with the `scene-art` skill; translation review stays with the `hungarian-teacher` skill; spec-index rewrites stay with the `spec-tracker` skill; issue triage stays with the `issue-manager` skill.

## Agent skills

### Issue tracker

Issues live in GitHub Issues (`github.com/TomRook12/MagyarOtthon`). See `docs/agents/issue-tracker.md`.

### Triage labels

Default label vocabulary — `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context — `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
