# Architecture

## Overview

A static React app, built with Vite and served from GitHub Pages at
`https://tomrook.co.uk/MagyarOtthon`. There is no server, no accounts and no sync. All progress
is in the phone's `localStorage`.

## Files

| Path | What it is |
|---|---|
| `src/main.jsx` | Entry point. Mounts `App` |
| `src/App.jsx` | The whole app: data, logic, styles, components |
| `index.html` | Shell. Links `public/manifest.json` |
| `public/` | Copied as-is into the build: `manifest.json`, icons, and the pictures and audio for the Moment (`public/art/`, `public/audio/`) |
| `scripts/validate-curriculum.mjs` | Checks the lesson data and the Moment data. Run by `npm run validate:curriculum` |
| `vite.config.js` | `base: '/MagyarOtthon/'`, plus the build stamp shown on screen |

## Data

Two data arrays sit in `// ─── LESSON DATA` in `App.jsx`:

- `LESSONS[]`: the 30 Bath Time quiz lessons, now called **Word practice**. Each has phrases,
  question types and a rung on the progression ladder.
- `MOMENTS[]`: the "Say it tonight" scenes. Each has pictures (`frames`), lines of speech,
  a build sequence and a twist. Its shape is in `docs/app-map.md` (section C2).

Both are checked by `validate-curriculum.mjs`, which imports `App.jsx` up to the `// ─── STYLES`
banner. Nothing below that banner may be needed at import time.

## State

- All persisted state goes through `useStats()`. It saves to `localStorage` under
  `magyar-otthon-stats-v3`.
- Word practice keeps `lessonScores`, `phraseScores` and `lastActiveLessonId`.
- The Moment keeps `moments` (per scene: runs, last visit, the line chosen for tonight) and
  `lines` (per line, keyed `"<moment>.<line>"`: a schedule box, a due date and a count of times said).
- `loadStats()` merges the stored object over the defaults, so new keys need no version bump.

## Word practice

- `generateQuestions()` builds each quiz at runtime from a lesson's phrases. Question generators
  are the `gen*` functions in `// ─── QUESTION GENERATORS`.
- The quiz runs in `QuizEngine`. Remedial and Band Review are built in memory from wrong answers
  and are never saved.

## Moment player

`MomentPlayer` runs one `MOMENTS[]` entry through its steps: warm-up (when lines are due), Scene,
Meet, Build, Your turn, Twist and Tonight. The design is in `docs/specs/say-it-tonight-bath.md`.

- The rules (queue, answers, schedule) are pure helpers under `// ── Moments:`, above `STYLES`, so
  the validator can simulate them. The components only draw.
- `playLine()` owns all sound. Each play or stop bumps `audioRun`, so a replaced clip can neither
  speak late nor start the next line. If a clip will not play, the phone's Hungarian voice says it.
- The picture box shrinks on short screens. Spots are fractions of it, so they still line up.

## Pictures, audio and offline

- Pictures are `.webp` files in `public/art/<art>/`, one per frame. Audio is `.mp3` in
  `public/audio/<audio>/`, one per line. See ADR 0008.
- `vite.config.js` writes `dist/sw.js` at build time. It caches every built file, so a lesson runs in
  aeroplane mode after one online visit. It is scoped to `/MagyarOtthon/` and deletes only its own
  caches, because other projects share the domain.
- A new version is fetched in the background and used the next time the app is fully closed and
  reopened. It never replaces a lesson in progress.
- Nunito is bundled in `public/fonts/`, including the `latin-ext` file that holds ő and ű.
- anidoodle (pictures) and Piper (voice) are authoring tools only. Neither is a dependency.

## Build & deploy

```bash
npm run dev                 # local dev server
npm run build               # writes dist/, stamped with the git commit and date
npm run validate:curriculum # lesson and Moment data checks
```

Merging to `main` deploys: `.github/workflows/deploy.yml` builds and publishes to GitHub Pages.

The build stamp (`__BUILD_SHA__`, `__BUILD_DATE__`) is shown on screen, so a stale client
can be told from a missing feature. Look at it first when an update seems not to have arrived.
