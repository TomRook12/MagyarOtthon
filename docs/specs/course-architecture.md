# Spec: Course architecture, one place for every shared part

> **Status:** In progress. Tom approved the map and this design on 2026-12-29, and asked for Stages 2 and 3 to be built.
> **Branch:** `claude/happy-faraday-stlerc`

## Goal

Let the course grow from 35 steps to about 760 without each new Level needing new code, and make every reused thing (a
word, a layout, a question type, a picture, a voice) changeable in one place.

## Background

Tom, 2026-12-29: words should be decided and placed ahead of time, not lesson by lesson; the whole course should be
designed before building; reused parts should be central; future agents need a skill to build it out.

What is already shared: all lesson steps sit in one frame (`LessonFrame`), questions share their footer and result, and
people and props are drawn from `art/cast.ts` and `art/props.ts`. What is not:

| Reused thing | Now | Cost of a change |
|---|---|---|
| Lesson logic (queue, misses, progress, saving) | Written out separately in each of the players: words, sounds, patterns, chats, stories, scenes | The same fix several times |
| Order of questions in each kind of step | Inside builder functions in `App.jsx` | Code change |
| Pictures | A picture's frames, spots and description live inside the scene that first used it | A chat has to borrow a whole scene to show a picture |
| Voices | Which voice speaks for whom is in the voice script | Not visible to lessons |
| Clips | "Ügyes vagy!" is stored eight times, as eight copies of one file | Re-record eight files |
| Words shown on buttons and results | Typed where they are used | Search and replace |
| Which words come when | Chosen Level by Level | Gaps and repeats found late |

## Requirements

### Must have
- [ ] Every word and pattern of all eight Stages placed before more lessons are built
- [ ] One home for each shared part, as in "Change it once" below
- [ ] A new Level is data only: no change to screens or logic
- [ ] A new question type is one file and one line in a list, and every kind of step can then use it
- [x] Recognising a known word with an ending is practised as a skill of its own
- [ ] The 35 live steps look and behave the same after the move, and saved progress loads
- [ ] No new dependency. `STORAGE_KEY` and all ids unchanged

### Out of scope
- Changing the look of the app
- An editor for lessons. They stay as files that people and agents edit
- Word practice, which is to be retired

## Design

### 1. Four layers

| Layer | Answers | Lives in |
|---|---|---|
| **Course map** | Which words and patterns, in which step | `docs/curriculum/course-map/stage-N.md` |
| **Lessons** | What is said | Drafts: `docs/curriculum/lessons/N.N.md`. Live: `src/content/stage-N.mjs` |
| **Shared parts** | How it looks, asks, sounds | `src/shared/`, `art/` |
| **Player** | What happens next, what is saved | `src/App.jsx` |

Each layer may use only the ones below it by name. A lesson says "gap question, this sentence", never how a gap question looks.

### 2. The course map

The map is written: **72 Levels, 10 of them in Stages 1 and 2, 1,993 words, 205 patterns, about 820 steps.** It replaces the planning figures in
[path-to-b2](path-to-b2.md).

| Stage | Levels | New words | Words by the end | Patterns | Steps |
|---|---|---|---|---|---|
| 1 First words (built) | 5 | 54 | 54 | 0 | 26 |
| 2 Asking and answering | 5 | 70 | 124 | 15 | 50 |
| 3 Our day | 7 | 196 | 320 | 22 | 78 |
| 4 Getting things done | 8 | 248 | 568 | 28 | 101 |
| 5 Why, if and because | 10 | 298 | 866 | 30 | 120 |
| 6 Telling it properly | 11 | 348 | 1,214 | 33 | 133 |
| 7 What I think | 12 | 369 | 1,583 | 36 | 144 |
| 8 Holding my own | 14 | 410 | 1,993 | 41 | 167 |

- A word counts once, in its dictionary form. `könyv`, `könyvet` and `könyvem` are one word.
- Each word has exactly one home. `node scripts/course-map.mjs` fails if a word is planned twice, a step has more than
  seven, or the built lessons don't match the map.
- I compared the map with a frequency list of written and spoken Hungarian. That added everyday words I had missed (`vissza`, `élet`, `ablak`,
  `térd`, `hűtő`) and removed rare ones. The list is a guide: it is full of news and names, so the map does not chase its score.
- The map can change. A word moves by moving it in one file, and the checks then say which lessons it breaks.

### 3. Endings as a skill

Hungarian does most of its work with endings, so hearing `kertben` and finding `kert` in it matters as much as knowing
`kert`. A pattern lesson teaches each ending. After that, any known word can take it, and the lesson file says so:
`built: könyvet < könyv + thing-you-want`.

From that line the app can make two new question types, with no extra writing:

| Question | Shown | Asked |
|---|---|---|
| **Find the word** | `könyvemet` | Which word do you know in here? `könyv` · `könnyű` · `kenyér` |
| **What does the ending do?** | `kertben`, with -ben marked | in the garden · to the garden · my garden |

They appear in Mix steps and Practice from Level 2.2. The first use of each ending on a word is always heard before it is asked for.
Words that change shape (`vizet`, `kenyeret`) are still taught by name.

### 4. Shared parts

```
src/
  App.jsx                 screens, player, saved progress
  content/stage-N.mjs     lessons, data only
  shared/
    theme.mjs             colours, sizes, buttons
    wording.mjs           praise, button names, step names, times
    people.mjs            who can speak: name, side of the screen, voice, speed
    pictures.mjs          each picture: frames, spots, descriptions
    recipes.mjs           each kind of step: its questions, in order
    layouts.jsx           lesson frame, intro, finish, phrase card, talk
    questions/            one file for each question type, and index.mjs listing them
art/                      cast.ts and props.ts, as now
public/art, public/audio  the files themselves
```

**A question type** is one object: how to build it from a sentence, how to show it, and what it credits.

```js
export default { id: "gap", needs: ["hu", "en", "gap"], build: (item, known) => ({...}), Screen, credits: "words" }
```

**A recipe** is a list. Changing a kind of step changes every step of that kind:

```js
pattern: ["idea", "meet*3", "hear", "gap*4", "make*4"],
mix:     ["note?", "find-word*2", "gap*3", "make*3", "say*2"],
```

A lesson may override its recipe, but the check asks for a reason in a comment. **One player** runs every recipe: queue, misses that
come back once, progress bar, report, save. Scenes keep their own first screens inside it.

**Sounds** are found by who speaks and what is said. The same words in the same voice are stored once.

### 5. Change it once

| To change… | Edit | It reaches | The check that catches trouble |
|---|---|---|---|
| A word's spelling or English | the word, in its Stage | every lesson, Practice, Progress | sentences that no longer contain it |
| Where a word is taught | the course map | the lesson files that must follow | T1, T3 |
| A layout or colour | `layouts.jsx`, `theme.mjs` | every step | before and after pictures at 375 x 620 and 390 x 760 |
| How a question works | its file in `questions/` | every kind of step that uses it | hundreds of made-up runs, as today |
| The order in a kind of step | `recipes.mjs` | every step of that kind | T9 |
| A prop or a person | `art/props.ts`, `art/cast.ts` | every picture that uses it, once redrawn | `draw.mjs` shows old beside new |
| A picture's spots | `pictures.mjs` | words, scenes, chats, stories | spots must exist in the named frame |
| A voice | `people.mjs` | every line that person says, once remade | the voice script listens to each clip |
| Praise or a button's name | `wording.mjs` | everywhere | none needed |

Pictures and clips are files, so they must be redrawn or remade after a change. The scripts will list what is out of date, by
comparing a fingerprint of the text, voice and art files with the one saved when each file was made.

### 6. Growing to 760 steps

- **Lessons load by Stage.** The list of steps is always loaded. A Stage's sentences load when it is opened, and are kept offline.
  About 9 KB a Level today, so perhaps 500 KB to 1 MB for the whole course.
- **Sound downloads by Stage**, as in the [Stage 2 spec](stage-2-asking-and-answering.md).
- **Checks stay fast.** Both map and lesson checks take under a second now.
- **New pictures are the exception.** A picture is added to the library and can then be used anywhere. Each Level says which existing one it uses first.

### 7. Who does what

The [`lesson-builder` skill](../../.claude/skills/lesson-builder/SKILL.md) takes one Level from map to approved draft to app, so several
agents can each take a Level. It hands Hungarian to `hungarian-teacher`, clips to `hungarian-voice` and pictures to `scene-art`.

## Implementation tasks

**A. Design, no change to the app**
- [x] Course map for all eight Stages, with a check
- [x] Lesson draft format, with a check of rules T1, T3, T5, T6 and T7
- [x] The 41 remaining Stage 2 steps moved into that format
- [x] `lesson-builder` skill
- [x] Tom approves the map and this spec
- [x] No fluent speaker is available (Tom): the `hungarian-teacher` review and its record take that place
- [x] Lesson drafts for Stages 2 and 3, which Tom asked for on 2026-12-29. Stages 4 to 8 come from the map as each comes up

**B. Shared parts, one at a time. The app must look the same after each**
- [x] Before and after pictures of all 35 steps, taken by script
- [x] `theme`, `wording`, `people`
- [x] `pictures`, taken out of the scenes
- [ ] `questions/`: move the present types
- [ ] `recipes` and the one player: patterns and mixes first, then words and sounds, chats and stories, scenes last
- [x] One clip for each line and voice in Stages built from drafts: the file is named after the words
- [ ] Validator reads recipes and pictures. Rules T1 to T10 kept
- [ ] `docs/architecture.md`, `docs/app-map.md`, `docs/conventions.md`, `CONTEXT.md`

**C. New**
- [x] "Find the word" and "What does the ending do?"
- [x] Sound downloaded by Stage (ADR 0013)
- [x] Lessons loaded by Stage (ADR 0016)
- [x] `lesson-builder` turns an approved draft into Stage data by script
- [x] `scripts/design-check.mjs` holds the plan and the drafts to every app rule before review; a Level that fails can't be reviewed, approved or built
- [x] Tom's approval of a Level ends when its English changes

Then lessons, Level by Level, starting with 2.2.

## Open questions

- How many Levels should have their lines written before building starts? The map and structure cover everything now. Lines for the 62 Levels of Stages 3 to 8
  would be about 3,000 sentences, all needing a fluent reader, and what the trial teaches would arrive too late to
  shape them. **I suggest Stages 2 and 3 in full, and the rest from the map as each Stage comes up.** *Tom*
- How old are the children, and does the partner want to use the app too? It affects Stages 3 and 7. *Tom*

## Acceptance criteria

- [ ] A Level is added without touching `src/App.jsx` or `src/shared/`
- [ ] A new question type is added with one file and one line
- [ ] Changing one colour, one praise word and one recipe each takes one edit, and shows in every kind of step
- [ ] The 35 live steps match their before pictures, and saved progress loads
- [ ] Works offline, and at 375 x 620
