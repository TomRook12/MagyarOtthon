# ADR 0014: "Your own words", and figures that grow by Stage

**Status:** Accepted 2026-12-30, as approved in [the groundwork spec](../specs/stages-4-to-8-groundwork.md). Amends [ADR 0012](0012-stages-threads-and-review.md).
**Date:** 2026-12-30

## Context

Every step so far has a set answer. The aim is to talk, and nobody at a table says a line from a list. The rules for a good
Level were also written for Stage 3, so a longer Stage 8 conversation would break them.

## Decision

- **A new kind of step, `o`, once in every Level from Stage 4.** A picture and a prompt, a few known words to lean on, then two
  model answers, short and fuller, beside your own.
- **You mark it yourself:** I could, Nearly, Not yet. "Not yet" offers the Level's last Mix again. Nothing is scored, and any mark finishes the step.
- **The recording stays in memory** and is dropped on leaving. Without a microphone, or offline, you say it aloud and carry on.
- **The mark is one new field**, `mark`, on the step's saved record. Older saved progress loads unchanged.
- **Longest line, chat turns and story length grow by Stage,** in one table in `scripts/lesson-format.mjs`. Nobody changes it to make a draft pass.
- **Grown-ups get their own voices from Stage 4:** `imre` for men, `berta` at its own pitch for women. Earlier clips keep the learner's voice.
- **A Level goes into the app only when Tom has approved it.** `review-lessons.mjs approve 4.1` records it, and the build leaves out the rest.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Score the answer | Our scorer compares a recording with one known line. It can't judge a free answer, and a wrong score is worse than none |
| Send the recording to a speech service | The app is offline and has no server |
| Ask for a typed answer | Slow on a phone, and it practises spelling, not talking |

## Consequences

- The app can't tell whether what you said was right. The model answers are the only check.
- Each Level from Stage 4 is one step longer.
