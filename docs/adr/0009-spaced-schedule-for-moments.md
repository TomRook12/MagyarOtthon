# ADR 0009 — Spaced Schedule for Moments

**Status:** Accepted. Amends [ADR 0003](0003-simplified-srs.md) for the "Say it tonight" format only.
**Date:** 2026-12-26

## Context

ADR 0003 schedules single phrases by `wrong` and `lastSeen` counts. A "Say it tonight" line is
different. It is said aloud at bath time, and the parent reports back whether they said it. The
useful question is "did it happen?", not "was the answer right?". The line should come back
after a longer gap once it has worked.

## Decision

- Each line keeps five boxes, due 1, 3, 7, 16 and 35 days after the last "Got it".
- "Got it" moves a line up one box, but only when it was due. Replaying the lesson on the same day
  does not push it weeks away. "Nearly" returns it to tomorrow.
- Lines are keyed by `"<moment id>.<line id>"`, for example `bath-in.duck`. Progress survives a
  correction to the Hungarian or English text.
- The saved shape is `stats.lines[key] = { box, due, said }` and `stats.moments[id]`. These are
  added inside the existing stats object.
- `STORAGE_KEY` does not change. `loadStats()` merges the new keys over the defaults, so existing
  v3 progress is kept.
- ADR 0003 still governs the old word lessons (`phraseScores`).

## Alternatives considered

| Option | Why rejected |
|---|---|
| Reuse `phraseScores` for lines | Its `wrong` count measures quiz answers, not whether a sentence was said |
| SM-2 ease and interval | Adds fields and tuning the family does not need; five fixed boxes are easy to read |
| Bump `STORAGE_KEY` to v4 | Wipes existing progress for no gain, since the new keys merge cleanly |
| Key by Hungarian text | A corrected translation would lose its history |

## Consequences

- `getDueLines()` returns the lines due today. The two-line warm-up at the start of a session uses it.
- The validator keeps the schedule honest through the simulation rule (M13), not through the
  schedule itself.
- Because the schedule is per line and not per lesson, a line is also due when its moment is
  replayed. That is intended.
