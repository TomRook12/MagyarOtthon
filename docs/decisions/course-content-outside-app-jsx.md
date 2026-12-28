# Decision: Course content lives outside App.jsx

> **Date:** 2026-12-28
> **Status:** Accepted. Approved by Tom, 2026-12-28.

## Context

`002-keep-single-file.md` keeps `src/App.jsx` as one file and says to look again past 3,000 lines. The file was
3,866 lines before this change. Most of that is course data: the Path's phrases, words, sound lessons and level
lists. The Path is set to grow into eight Stages (`docs/specs/path-to-b2.md`), so the data would grow with it.

The speech scorer was moved out for a similar reason (`speech-files-outside-app-jsx.md`). That record says it is
not a precedent for splitting the rest. This record is the one that allows the course data to move.

## Decision

Course content moves to `src/content/`, one file per Stage, joined by `src/content/index.mjs`.

- `stage-1.mjs` holds the Path as it stood: `MOMENTS`, `WORDS`, `WORD_LESSONS`, `SOUND_WORDS`, `SOUND_LESSONS`
  and `LEVELS`. The lessons did not change; two words gained a field that tells them apart from new ones. Later Stages get their own files in the same shape.
- The files are `.mjs`, so `node` can import them directly. The validator and the voice script need no build step.
- Content files hold data only. No app logic and no imports from `App.jsx`.
- Screens, logic and the old Word practice `LESSONS` stay in `App.jsx`. Word practice is to be retired, so its
  data is not moved.

## Alternatives considered

| Option | Why rejected |
|--------|-------------|
| Keep everything in `App.jsx` | It passes the 3,000-line point and every new Stage would add to it |
| Split by kind (`words.mjs`, `moments.mjs`) | A Stage is what a learner works through, and its steps cross kinds |
| One data file for all Stages | Brings back the single-file problem, just in another file |
| Move the screens too | Logic and screens depend on shared state. That is a larger split with no pressing need |

## Consequences

- `App.jsx` is smaller and the course can grow without making it larger.
- A new Stage is one new file plus one line in `index.mjs`. Nothing in `App.jsx` needs to change for the data.
- Content is still read in full by the app at runtime, so the offline behaviour is unchanged.
- Content files cannot hold logic. Any rule that needs code belongs in `App.jsx` or the validator.
- `docs/app-map.md` says where the data lives. `App.jsx` is still the place for screens and logic.
