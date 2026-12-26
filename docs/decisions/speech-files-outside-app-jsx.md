# Decision: Keep the speech scorer outside App.jsx

> **Date:** 2026-12-26
> **Status:** Accepted

## Context

`002-keep-single-file.md` keeps data, logic and UI in `src/App.jsx`. The speech scorer is about 700 lines of signal
processing with its own data files. It is needed only when the parent records.

## Decision

`src/speech/` holds `scorer.mjs`, `judge.mjs`, `lexicon.json` and `limits.json`. The app loads them with a dynamic
`import()` at the first recording. The screens and the microphone code stay in `App.jsx`.

## Alternatives considered

| Option | Why rejected |
|--------|-------------|
| Put it all in `App.jsx` | Slows every start for a feature not always used, and could not be tested alone |
| A package from npm | None found for Hungarian, and the app takes no new dependencies |

## Consequences

- The same files run in node, so the measurements test exactly what ships.
- This is not a precedent for splitting the rest of the app.
