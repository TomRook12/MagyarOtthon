# ADR 0010: Learning Path and Progress

**Status:** Accepted for the branch. Amends [ADR 0004](0004-v1-scope-cuts.md).
**Date:** 2026-12-26

## Context

The eight scenes stood alone. A beginner met whole sentences made of words nobody had taught, and
finishing a scene left no trace. Tom asked for completion, tracking, levels and beginner lessons.

## Decision

- **A path.** Four levels, 21 steps. A word lesson comes before every scene. A validator rule (P4)
  fails the build if a scene line uses a word not taught earlier.
- **Nothing is locked.** Home puts the next step first. Any step can be opened.
- **Home leads with the path, not the time of day.** The time of day now chooses only among scenes
  already played.
- **Progress page is back**, for scenes and words only. ADR 0004 had cut it.
- **Levels are the existing boxes** (ADR 0009) under four names. No second measure of learning.
- **A complete scene stays complete.** Its lines can still fall back.
- **Still cut:** streaks that reset, points, daily goals, percentages, pass marks.
- **No `STORAGE_KEY` bump.** `words`, `wordLessons` and `days` merge over the defaults.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Lock later steps | An adult who knows some Hungarian would be stuck, and the family needs any scene any day |
| One long vocabulary course before the scenes | Weeks before the first useful sentence |
| Teach words inside each scene | Makes a four-minute scene longer, and words shared by scenes get taught twice |
| Dictionary forms (`cipő`) | The learner would then hear `cipőd` and not know it |

## Consequences

- New scenes need a word lesson, or P4 fails.
- People who played scenes before the path keep them; their next step is the first word lesson.

## Addendum (2026-12-26): The sounds

A first level, **The sounds**, now comes before First words: five sound lessons, 26 steps in all. It is a Level like the others, so the rules above hold: nothing is locked, a sound lesson's runs are saved in `wordLessons`, and sounds are not scheduled for practice and are not words. Validator rules P7 and P8 check the sound data and the step builder. The "four levels, 21 steps" in the Decision is the count before this addendum.
