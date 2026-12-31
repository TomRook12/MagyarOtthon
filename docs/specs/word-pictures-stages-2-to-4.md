# Spec: Pictures for the word lessons, Stages 2 to 4

> **Status:** In Progress. Approved by Tom 2026-12-31
> **Branch:** `claude/festive-wright-cmrh9f`

## Goal

Show a picture with every word a child could name from one, so Stages 2 to 4 are learned by looking as well as by reading English.

## Background

In Stages 2 to 4 every chat, story and "Your own words" has a picture. None of the 478 new words has one, and nor do the patterns or mixes.
Only 14 words in the whole app have a picture, all from Stage 1. The app can already show word pictures: on the word's card, in "What does this mean?" and on the Path.

Counted word by word on 2026-12-31:

| Stage | New words | The app already has a drawing to start from | Needs a new drawing | Best left without |
|---|---|---|---|---|
| 2 | 69 | 24 | 27 | 18 |
| 3 | 188 | 39 | 62 | 87 |
| 4 | 221 | 30 | 93 | 98 |
| All | 478 | 93 | 182 | 203 |

The last column is words such as *but*, *maybe*, *Thursday* and *which*. A picture of those would have to be guessed at, so they stay as they are.

## Requirements

### Must have
- [ ] Each picture passes one test: someone who can't read it says the right word, not the word next to it. If not, that word gets no picture
- [ ] The same people, colours and pen as the scenes
- [ ] No letters or numbers in a picture. Numbers are shown as things to count: three ducks for *három*
- [ ] Pictures work offline, like the rest of the app

### Nice to have
- [x] A scene at the top of each mix and pattern, from the ones already drawn

### Out of scope
- Stages 5 to 8 word pictures. Decide after seeing these
- New full scenes, and any change to the exercises

## Design

**1. Scenes for mixes and patterns. No drawing.** Stages 2 to 4 have 52 mixes and 65 patterns, and there are 22 scenes to choose from. Each lesson names one, and the app shows it on the Path and at the start.
The Stage 7 and 8 drafts already name a scene for nearly every lesson, but `build-lessons.mjs` only uses it for chats, stories, "Your own words" and Look backs. One change there lets all of them use it.

**2. A picture for each word.** Today a word picture must be a close-up of part of a scene. Most of these things are in no scene, so the draw command learns a second way: one thing alone on a plain background.
- `art/wordPics.ts`: one short entry per word, using `cast.ts` and `props.ts`. New things go in `props.ts`, as always
- `src/shared/word-pictures.mjs`: the list of words that have one, joined on in `src/content/index.mjs`. The lesson drafts don't change, so no review or approval is lost
- `validate-curriculum.mjs`: every listed word has its file

**Doing words and feelings** (*run*, *sad*, *wash*) use the child or parent in a pose. *This one, not that one* words (*beside*, *behind*, *tall*, *short*) show the same two things each time, so only the meaning changes.

**Size.** A word picture is about 23 KB, so 275 add about 6 MB to what the phone keeps for offline use.

## Implementation tasks

Each part ends with a sheet of pictures for Tom to look at before the next begins.

- [x] Part 1: scenes for the mixes and patterns of Stages 2 to 4, and switch on the ones Stages 6 to 8 already name. 117 lessons, each photographed at 375 x 620; `check-lessons.mjs` now asks for a scene. Tom has yet to look
- [x] Part 2: the draw-alone way, and Stage 2's 51 words. All checked at full size and at 84 pixels, and the 13 word lessons played at 375 x 620. *asztal* is a bare table and *konyha* a cooker, cupboard and shelf, so they don't look alike. Tom has yet to look
- [x] Part 3: Stage 3's words. 95 drawn. *könnyű*, *nehéz*, *közel* and *kinyit* were dropped: a second reader could not tell them from other words in their lessons
- [x] Part 4: Stage 4's words. 114 drawn. Numbers, talking words and feelings about things have no clear picture, so they stay as words
- [x] For each part: every picture checked at full size and at 84 pixels, the smallest size the lessons use, then the lessons played at 375 px wide
- [x] `scene-art` skill, `docs/app-map.md` and an ADR note for the second kind of word picture

## Open questions

- Two that would look alike, *asztal* and *konyha*, are drawn as one bare thing and as a whole room. Is that clear enough? Settle on the Stage 2 sheet. *Tom*

## Acceptance criteria

- [x] (Stage 4 done: 107 of 114 first time. The seven misses were redrawn, and each was then named right by a new reader. Stage 3 done: 94 of 99 first time. The misses were dropped or redrawn, and each redrawn one was then named right by a new reader. Stage 2 done: 51 of 51. Two were unsure, *tej* and *iskola*, and were redrawn until a new reader was sure) A second reader, shown each picture without its word and given the lesson's other words, names at least 9 in 10. The rest are redrawn or dropped
- [ ] Tom has seen each part's sheet and said yes
- [ ] No lesson text, review or approval changed
