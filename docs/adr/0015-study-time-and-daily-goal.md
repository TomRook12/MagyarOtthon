# ADR 0015: Study time and a daily goal

**Status:** Accepted. Amends [ADR 0004](0004-v1-scope-cuts.md) and [ADR 0010](0010-path-and-progress.md).
**Date:** 2026-12-31

## Context

ADR 0004 cut time tracking and daily goals, and ADR 0010 kept daily goals out. Tom asked for both, because the habit of
studying is what helps him. The design is in [minutes-and-reminder](../specs/minutes-and-reminder.md).

## Decision

- **Study time is counted by itself**, while a lesson or practice is on screen. It pauses after a minute without a tap,
  key press or sound.
- **Seconds are kept per phone** for each date, and added up to show. Two phones can then be joined, however often, without
  losing or repeating a minute.
- **A daily goal in minutes is optional**, and off until set.
- **A goal is saved with the date it starts.** Changing it never rewrites earlier days.
- **Still cut:** streaks that reset, points, prizes, and any mark for a missed day.
- **No `STORAGE_KEY` bump.** `time` and `goals` merge over the defaults.

## Alternatives considered

| Option | Why rejected |
|---|---|
| A timer the learner starts | Easy to forget, so the numbers would be wrong |
| Estimate from finished lessons ("about 4 minutes") | Misses unfinished lessons and is wrong for most people |
| One number per date, adding what each phone has added since the last sync | Counts minutes twice if an upload arrives but its reply is lost |
| One goal in `settings` | Raising it would undo days already reached, and accounts do not sync a change in settings |

## Consequences

- Two phones that set a different goal on the same date keep the higher one.
- A signed-in phone backs up its minutes, so the privacy notice names them.
- A new screen that counts as study must be added to `TIMED_SCREENS`.
