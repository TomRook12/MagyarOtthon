# Spec: Learning path with beginner lessons

> **Status:** In Progress (go-ahead to build on the branch, 2026-12-26; publishing needs a separate yes)
> **Branch:** `claude/determined-franklin-ho3se2`

## Goal

Take an adult who knows no Hungarian from single words to whole sentences, so no scene uses a line
made of words they have never met.

## Background

Tom, 2026-12-26: "what I had in mind was also the levels/paths. At the moment the lessons are very
standalone and there is no vocab build in, just straight in; there should be beginner lessons."
Issue #56 said the same of the old lessons: everything at once is overwhelming.

This is built together with [completion-tracking](completion-tracking.md).

## Requirements

### Must have
- [x] A path of four levels and 21 steps: 13 word lessons and the eight scenes
- [x] Every word of a scene's parent lines is taught in an earlier step
- [x] Word lessons that need no Hungarian to start, about three minutes each
- [x] Home shows the next step first, then the whole path
- [x] Words come back on the same schedule as lines, and count on the progress page
- [x] Nothing is locked: any step can be opened at any time
- [x] "I know these" skips straight to the questions

### Out of scope
- New scenes, new pictures, locks, points, percentages
- Removing Word practice

## Design

### The path

| Level | Steps |
|---|---|
| 1. First words | First things · Here and where · Come, yes and no |
| 2. Evening at home | Dinner words → *Dinner's ready* · Bedtime words → *Getting into bed* · Bath words → *Getting into the bath* |
| 3. Your things | Your things (`cipőd`, `kabátod`…) · Getting dressed words → *Getting dressed* · Leaving words → *Out of the door* · Homework words → *Homework at the table* |
| 4. Whole sentences | I and you · Going home words → *Time to leave the park* · Hide and seek words → *Hide and seek* |

Words are taught in the form the scene uses (`a kádba`, "into the bath"). Grammar is one plain
sentence at most: "A -d on the end means it's yours".

### A word lesson

1. Title, the words' number, **Start** and **I know these**
2. Meet two words: picture if there is one, sound, guide, meaning. Then hear each and choose its
   picture or meaning. Repeat until all are met
3. See each meaning, choose the Hungarian
4. Build two or so short phrases from tiles, using only words met so far
5. Finish: the words and their levels, progress through the level, and the next step

A miss comes back once at the end. A word right every time in the lesson counts as "Got it", else as
"Nearly" (ADR 0009). Pictures are crops of the scene pictures, so no new art is needed.

### Home

1. The Tonight question, if there is one
2. A large card: the next step on the path
3. "Good for this evening": a scene already played, chosen by time of day. Hidden until one has been
   played
4. Days this week and "Your Hungarian"
5. The four levels with their steps, done and not done

Somebody who has played scenes already keeps them as done. Their next step is the first word lesson,
and "I know these" makes it short.

### Data

`WORDS`, `WORD_LESSONS`, `LEVELS` in `src/App.jsx`. Saved, with no change to `STORAGE_KEY`:

```js
words: { "kacsa": { box: 1, due: "2026-12-27", said: 0 } },
wordLessons: { "first-things": { runs: 1, last: "2026-12-26" } },
```

A word lesson finished counts as a day practised. Due practice mixes lines and words.

### Earlier decision this changes

Home suggested a scene by time of day. The path now comes first, and the time of day only chooses
among scenes already played. To record in ADR 0010.

## Implementation tasks

- [x] Word list, lessons, levels, saved progress and helpers
- [x] Hungarian review of every new word and phrase
- [x] Clips for every word and new phrase
- [x] Word lesson player
- [x] Home as a path
- [x] Validator rules: ids exist, every scene is on the path once, no scene line uses an untaught word
- [x] ADR 0010 and docs
- [x] Test by someone who did not build it
- [x] Ask before publishing

## Open questions

- A fluent speaker has not read or heard any of this. *Family, whenever convenient.*

## Acceptance criteria

- [x] A new user can go from the first lesson to the last scene by tapping the top card each time
- [x] Every word lesson can be finished with right and with wrong answers, and with "I know these"
- [x] Progress saved by the live version loads with nothing lost
- [x] Works offline, at 375 x 620 without scrolling inside a lesson, with 44 px targets and 4.5:1 contrast
- [x] The validator and build pass, with no dependency added
