# Spec: Listen, then check

> **Status:** In Progress
> **Branch:** `claude/quirky-feynman-qui9fr`
> **Asked for by:** Tom, 27 December 2026, three reports from the app (build 37b2646)

## Goal

In a question, tapping an answer lets you hear it and change your mind. Nothing is marked until you tap **Check**.
The question itself is bigger, centred, and reads question first.

## Background

- *"When selecting multiple options I want to be able to hear things out loud before being told if it's correct so I can
  evaluate all options"* (sounds-5). Today the first tap is final, and only the right answer is ever played.
- *"Sounds from one lesson blend in to the other… provide a delay between the lessons. Ideally confirming the selection
  is correct/wrong [first]"* (come-on). The overlap was a bug and is **already fixed**: leaving a step stops its sound,
  and the next clip waits 0.6 s (`useAutoPlay`). This spec adds the confirming part.
- *"Rework the top section for questions. Move the text a little more centrally along with the play button. The question
  needs to be bigger at the top and the wording reversed. Eg. What does this say: Eat"* (dinner-words, `pick`).

## Requirements

### Must have

- [x] Tapping an answer selects it (mustard fill, `aria-pressed`). Tapping another moves the selection
- [x] **Check** sits where **Next** goes. It is disabled until something is selected, and ignores a double tap (`useSettled` rule)
- [x] Check shows right or wrong straight away and plays the right word once. **Next** then replaces Check
- [x] An answer that is itself a Hungarian word is played each time it is tapped (table below)
- [x] Question at the top, centred: the question line, then the thing asked about, large. The play button is centred
- [x] Misses still come back once, and saved progress does not change

### Out of scope

- Word practice (`QuizEngine`), and "tap it in the picture" in scenes
- New recordings. Wrong pronunciation guides and single letters cannot be played: there is no honest clip of them

## Design

| Step | Component | Tap on an answer | Check |
|---|---|---|---|
| Word: English to Hungarian | `WordPick` | selects and **plays it** | yes |
| Sound: which of two words | `SoundPair` | selects and **plays it** | yes |
| Scene: which line | `Question`, `which` | selects and **plays it**; the small play buttons go | yes |
| Word: hear, choose meaning | `WordHear` | selects, silent. The answers are English or pictures, and playing their Hungarian would give the answer away | yes |
| Sound: missing letter | `SoundSpell` | selects, silent | yes |
| Sound: how is it said | `SoundRead` | selects, silent. The two wrong guides are not real words | yes |
| Phrase tiles | `WordPhrase`, `Question` `make` | places the tile, silent: 13 of the 41 word-lesson tiles have no clip of their own | yes, once every gap is filled, so a tile can still be moved |

Top of a question (`pick` on the left, `hear` on the right):

```
     How do you say:               What does this mean?

          Eat                              ( ▶ )
```

- Question line 24 px, the thing asked about 46 px (less for longer text), play button 76 px. The question sits mid-screen. All must fit 375 x 620 without scrolling
- One shared `Ask` component (question line, then its content) used by every step in the table
- Shared pieces: `CheckFooter` (Check, then Next), `Result`, `HuAnswer` (selects and plays), `answerStyle`, `TileAnswer`
- The selection is local state in each step. The players' `answer()` and `next()` keep their meaning

Wording, question first everywhere:

| Step | Now | Proposed |
|---|---|---|
| `WordPick` | Eat / How do you say it? | How do you say: / **Eat** |
| `WordHear` | ▶ What does it mean? | What does this mean? / ▶ |
| `WordPhrase` | Here's the soup! / Tap the words in order. | How do you say: / **Here's the soup!** |
| `SoundRead` | How is it said? / húsz | How do you say this word? / **húsz** |
| `SoundSpell` | What's missing? | What's missing? (centred) |
| `SoundPair` | Which one do you hear? | Which one do you hear? (centred) |

## Implementation tasks

- [x] `Ask`, the Check/Next footer and the selected style
- [x] Word lesson steps: `WordPick`, `WordHear`, `WordPhrase`
- [x] Sound lesson steps: `SoundSpell`, `SoundRead`, `SoundPair`
- [x] Scene questions: `which` and `make`
- [x] Update `docs/app-map.md` and `docs/architecture.md`
- [x] Browser test: every step type, right and wrong, at 375 x 620

## Decisions (Tom, 27 December 2026, after trying a mock-up)

- The wording is "How do you say:"
- Scenes are included. Tapping something in the picture (`find`) still answers straight away

## Acceptance criteria

- [x] Every answer can be tapped, and heard where the table says so, any number of times before Check
- [x] No right or wrong sign appears before Check
- [x] No clip ever plays over another or into the next step
- [x] Every lesson can still be finished with right and with wrong answers, and with sound off
- [x] Fits 375 x 620 without scrolling, 44 px targets, 4.5:1 text contrast
- [x] The validator and build pass, with no dependency added
