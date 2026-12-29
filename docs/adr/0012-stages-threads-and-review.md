# ADR 0012: Stages, Threads and Review

**Status:** Accepted 2026-12-28. Amends [ADR 0009](0009-spaced-schedule-for-moments.md) for the review schedule and
[ADR 0010](0010-path-and-progress.md) for the Path.
**Date:** 2026-12-28

## Context

The Path had five Levels of steps and no way to grow past them. Tom wants the learner taken towards B2 speaking
through family life, without rushing. That needs more content, more steps of new kinds, and a review that still works
with thousands of items. The plan is in [the spec](../specs/path-to-b2.md).

## Decision

- **Stages hold Levels, Levels hold Steps.** Stage 1 is today's Path, unchanged. Each Stage has a plain "I can" goal.
- **Threads.** A thread is one idea and the steps that build it. Each step adds one new thing: words (7 at most) or
  one pattern, never both.
- **Four new step kinds:** Pattern `p`, Mix `x`, Chat `c` and Story `t`. Chats are saved in `moments`. The other
  kinds are saved in `wordLessons`.
- **Review by sentence.** Due words are gathered into sentences, unseen sentences first. "Got it" credits every due
  word in the sentence. After "Nearly", the learner marks which words slipped, and only those come back tomorrow.
- **Longer gaps.** Boxes are now 1, 3, 7, 16, 35, 90 and 180 days. "Known" still starts at box 5, so nothing shown to
  the learner changes.
- **Home offers review.** When 8 or more items are due, Home offers review above the next step. Nothing is locked.
  (Changed 2026-12-29 by [bottom-tabs](../specs/bottom-tabs.md): Home always shows Daily practice, whatever is due.)
- **Saved data.** `sentences` is added as `{id: date}`. `STORAGE_KEY` stays `magyar-otthon-stats-v3`, and the new keys
  merge over the defaults.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Keep the 35-day top box | At 35 days, one round of 8 a day keeps up with only about 280 items. The course passes that during Stage 3 |
| Review each word on its own | Reviews feel like a quiz, and one sentence is a better test of speaking |
| Bump `STORAGE_KEY` to v4 | Wipes progress for no gain, since the new keys merge cleanly |
| Lock later Stages | An adult who already knows some Hungarian would be stuck, and the family needs any step any day |

## Consequences

- Rules T1 to T8 in `scripts/validate-curriculum.mjs` apply from Stage 2. Stage 1 is exempt. Rules T9 (builders) and
  T10 (review load) apply to every Stage, and T10 checks that 500 items take no more than 15 minutes a day.
- The build finds the words and patterns in each phrase by their spelling, and fails if one has not been introduced.
  Each new pattern therefore needs a `find` rule.
- A sentence is used in review only when every word in it has been started. A due word that no such sentence uses is
  asked on its own, as before. Lines from scenes are still reviewed as lines.
- Practice still takes at most 8 items a round, so the longer boxes are what keep it small.
- Old progress is kept, because the new keys merge over the defaults (see ADR 0010).
