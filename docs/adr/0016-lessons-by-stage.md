# ADR 0016: Lessons loaded Stage by Stage

**Status:** Accepted 2027-01-01, as planned in [the course design](../specs/course-architecture.md).
**Date:** 2027-01-01

## Context

The app loaded the text of every Stage before it showed anything. With Stage 7 that was about 900 KB compressed, and Stage 8
would have made it 1.3 MB. Any lesson may be started at any time, so nothing can be left out or locked.

## Decision

- **Always there:** the app, Stages 1 and 2, and the list of every step (`src/content/built/outline.mjs`). About 200 KB compressed, 46 KB of it the list.
- **When the app opens:** the Stages up to the one the learner needs. That is the one they are on, or a later one they have
  started a step in. The next Stage follows quietly two seconds later.
- **When a lesson is tapped:** its Stage, and those before it, if they are not loaded yet. "Getting this lesson…" shows if that
  takes more than 0.4 seconds.
- **For offline use:** the service worker still keeps every Stage's text from the first visit, in the background.
- **Stages always load in order.** A lesson uses words and sentences from the Stages before it.
- **The lists in `src/content/path.mjs` grow and are never replaced.** Look-ups made from them are rebuilt by `onStages`.
- **Scripts read `index.mjs`**, which is the same lists with every Stage loaded, so every check still covers the whole course.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Load only the tapped lesson's Stage | Its wrong choices, endings and sentences come from earlier Stages |
| Don't keep later Stages for offline use | A tapped lesson would fail on the train |
| One small file for each Level | Many more files, and Practice needs them all anyway |

## Consequences

- A learner on Stage 8, or one who has tried a step there, still loads everything at the start.
- If a Stage can't be fetched, the app opens with the Stages it has, and a tapped lesson says it isn't on the phone yet.
- `outline.mjs` must match the drafts. `build-lessons.mjs` writes it, and the course check fails if it is out of date.
- Stages 1 and 2 are built as a file of their own (`vite.config.js`), so a change to the app doesn't rename every Stage's file
  and make phones fetch them all again.
