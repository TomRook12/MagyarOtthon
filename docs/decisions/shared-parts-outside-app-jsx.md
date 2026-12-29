# Decision: Shared lesson parts live outside App.jsx

> **Date:** 2026-12-29
> **Status:** Proposed. Needs Tom's approval with `docs/specs/course-architecture.md`.

## Context

`002-keep-single-file.md` keeps `src/App.jsx` in one file and says to look again past 3,000 lines, or when a clear, stable
boundary appears. It is 3,748 lines, even after course content moved out. The course is planned to grow from 35 steps to about 760, and Tom has asked for layouts, question types and
pictures to be central and changeable in one place.

Lesson logic is now written out in each player, so a fix to one is a fix to all of them by hand.

## Decision

Reused lesson parts move to `src/shared/`: theme, wording, people, pictures, recipes, layouts, and one file for each question type.
`App.jsx` keeps the screens, the one lesson player and saved progress.

- Shared files never import from `App.jsx`.
- Files that the validator or voice script read are plain `.mjs` with data or logic only. Anything with JSX is `.jsx`.
- Inline styles and the `C` colours stay as they are. No new dependency.

## Alternatives considered

| Option | Why rejected |
|--------|-------------|
| Keep one file and share parts inside it | It works, but several agents building at once would all edit the same file, and scripts can't read parts of it cleanly |
| Split everything, screens too | Screens share state and are not reused. More risk for no gain now |
| A component library or a lesson engine from outside | Breaks the zero-dependency rule |

## Consequences

- "Read one file to understand the app" is no longer true. `docs/app-map.md` must say where each part is.
- A change to a shared part reaches every lesson, good or bad, so before and after pictures become part of the check.
- `docs/conventions.md` and `CLAUDE.md` need updating when this is accepted, and 002 is then superseded.
