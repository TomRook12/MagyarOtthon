# Spec: Groundwork for Stages 4 to 8

> **Status:** In Progress
> **Branch:** `claude/festive-wright-cmrh9f`

## Goal

Settle everything Stages 4 to 8 share, once, so that each Stage's own spec is short and its Levels can be written without stopping.

## Background

Tom, 2026-12-30: draft the specs for the later Stages and build out now. The [course map](../curriculum/course-map/stage-4.md) already places
every word and pattern. This spec covers what the map does not: tools that fail past Stage 3, step kinds that were planned
but never built, rules that need a new figure, and the order of work.

| Stage | Spec | Levels | Steps in the map | New words |
|---|---|---|---|---|
| 4 Getting things done | [stage-4](stage-4-getting-things-done.md) | 8 | 88 | 238 |
| 5 Why, if and because | [stage-5](stage-5-why-if-because.md) | 10 | 110 | 300 |
| 6 Telling it properly | [stage-6](stage-6-telling-it-properly.md) | 11 | 122 | 348 |
| 7 What I think | [stage-7](stage-7-what-i-think.md) | 12 | 132 | 370 |
| 8 Holding my own | [stage-8](stage-8-holding-my-own.md) | 14 | 153 | 411 |
| **All** | | **55** | **605** | **1,667** |

The Stage specs propose small map changes. Together they add 6 patterns and 8 words. I tried them all on a copy of the map
and `course-map.mjs` passes. The map itself is unchanged until Tom agrees.

## Requirements

### Must have
- [ ] The three tool faults below fixed, each with proof that it fails on broken data first
- [ ] "Your own words", a step kind [the plan](path-to-b2.md) promises from Stage 4
- [ ] Other adults can speak in a chat or story without using the learner's own voice
- [ ] Rule figures by Stage, as in the table below, agreed by Tom before any draft relies on them
- [ ] Saved progress kept. No id renumbered or reused

### Nice to have
- [ ] Lessons loaded by Stage. Useful by Stage 6, not needed for Stage 4 (see Size)

### Out of scope
- New question types, and the one player in [course-architecture](course-architecture.md) part B. Nothing here waits for them
- Judging free speech

## Design

### 1. Three faults in the tools

I tested each on a copy of the repo.

| Fault | What happens | Fix |
|---|---|---|
| **A reused line vanishes** | A Stage 4 step that repeats a Stage 3 sentence is built with an empty line, and no error. `build-lessons.mjs` only looks back as far as Stage 2 | Look back through every earlier Stage, and stop with an error if a line isn't found |
| **A Level drafted out of order is not checked** | With 4.2 written but not 4.1, the check ignores 4.2 and prints "Lessons OK", even with an invented word in it | Say which Levels were skipped, and fail |
| **A Stage can't go live in parts** | Rules T3 and T4 judge Stage 3's words as soon as the first Stage 4 Level exists, not when Stage 4 is finished. A one-step 4.1 gave about 270 failures | Judge them once every Level of the next Stage in the map is built. The rule itself does not change |

### 2. Your own words (`o`)

A prompt, then you talk. One in each Level, after the story, so it is also the retelling the plan wanted from Stage 3.

1. A picture or a question: "Tell your partner what happened to the list."
2. Two or three known words to lean on, if wanted.
3. Record yourself. Nothing is scored and the recording is not kept.
4. Hear two model answers, one short and one fuller, beside your own.
5. Mark it: **I could**, **Nearly**, **Not yet**. "Not yet" suggests one step to play again.

Without a microphone, say it aloud and carry on. It brings nothing new, so it counts as a breathing step. It makes each Level one step longer: 55 more in all.

### 3. Who speaks

Chats so far have a child on the other side. Later ones need a shopkeeper, a teacher, grandma and friends.

- Today, any named adult gets the `anna` voice, which is also the learner's. Add an "other adult" voice, using `imre`, which is already supported.
- `imre` matched 16 of 60 takes when tested, against 29 for `anna`, so expect more clips to need a second try.
- All three voices are used up then. A chat with several friends tells them apart by name and picture, not by voice.

### 4. Rule figures by Stage

Two rules fit Stage 3 but not a grown-up conversation. The new figures are for approval here, not to be loosened later by whoever is drafting.

| | Now | Stage 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|
| Words in a line, average by the end | 5.1 | 5.8 | 6.5 | 7.3 | 8 | 8.5 |
| Longest line to build from tiles | no limit | 10 | 11 | 12 | 13 | 14 |
| Chat turns | 5 to 7 | 5 to 7 | 5 to 8 | 6 to 8 | 6 to 10 | 8 to 10 |
| Story, heard lines | 7 to 12 | 7 to 12 | 8 to 14 | 10 to 16 | 10 to 16 | 10 to 18 |

T6 stays: half a word at most from one Level to the next. The averages are targets, and the longest line is a new check, because a long line has to fit a 375 x 620 screen.

**Bringing words back is the hard part.** At the end of Stage 3, 180 words still need 859 more steps between them. That is about
ten old Stage 3 words in every step of Stage 4, on top of its own. Every draft starts from the `owed` list.

### 5. Size

| | Now | After Stage 8, estimated |
|---|---|---|
| App code and lessons, compressed | 190 KB | about 630 KB |
| Clips, Stages 2 up | 1,220 | about 7,400 |
| Sound, Stages 2 up | 19 MB | 120 MB or more |

Estimates from Stage 3's 7 Levels: 8 KB compressed, 112 clips and 1.9 MB a Level. Later lines are longer, so the true sound figure will be higher.
Sound already downloads by Stage ([ADR 0013](../adr/0013-sound-by-stage.md)). Finished Stages are never removed from the phone; that can wait until it is a problem.

### 6. Pictures

Twelve scenes exist, none of them a shop, surgery, restaurant or grown-ups' table. Each Stage spec asks for a few. A Level can be
drafted, reviewed and built with an existing picture, and given its own later.

### 7. Order of work

| | Work | Why here |
|---|---|---|
| 1 | Map changes and the three faults | Everything else depends on them |
| 2 | Draft and review a Stage, Levels in order | Each Level must bring back the last one's words |
| 3 | Next Stage's drafts | Needs only the drafts before it, not a finished build |
| 4 | "Your own words", the other adult voice | Before Stage 4 is built |
| 5 | Build, clips, pictures, play every step | Stage by Stage |

**Spend the extra usage on 1 to 3.** Drafting and review take the most of it. Clips are mostly machine time: the last 1,200 took about three hours.

The risk is what [course-architecture](course-architecture.md) warned of: lessons written before the family has used the earlier ones.
So **draft ahead, but build one Stage at a time**. A draft is cheap to change, while a live line has clips and saved progress.

## Implementation tasks

- [x] Agreed map changes for Stage 4 made, and `course-map.mjs` passes. Stages 5 to 8 only lost the words Stage 4 now teaches and took the review's fixes; their own changes wait for their specs
- [x] Planning figures updated in `path-to-b2.md` and `course-architecture.md`
- [x] The three faults fixed and shown to fail first
- [x] Rule figures by Stage in `check-lessons.mjs`, `validate-curriculum.mjs` and the `lesson-builder` skill
- [x] `o` in the draft format, the checks and the build
- [x] "Your own words" screen in `src/App.jsx`, and its saved marks merged over the defaults
- [x] Other adult voices (`imre` for men, `berta` at her own pitch for women) in `src/shared/people.mjs`, the build and the voice script
- [x] ADR for "Your own words" and the rule figures
- [ ] Lessons loaded by Stage
- [x] `CONTEXT.md`, `docs/app-map.md`

## Open questions

- Draft all five Stages ahead, or stop after Stage 5 and see how Stages 2 and 3 went? **I suggest Stages 4 and 5 now**, then decide. *Tom*
- How did the week's trial go? *Tom, before Stage 4 is built*
- How old are the children, and is one parent learning or both? It shapes Stages 5 and 7. *Tom, before Stage 5 is drafted*

## Acceptance criteria

- [ ] A Stage 4 step can reuse any earlier sentence, and the build stops if one is missing
- [ ] A Level drafted out of order fails the check
- [ ] Part of a Stage can go live with all rules passing, and Stage 3's words are still judged when Stage 4 is complete
- [ ] "Your own words" can be finished with a microphone, with it refused, and offline
- [ ] The present 155 steps are unchanged, and saved progress loads
