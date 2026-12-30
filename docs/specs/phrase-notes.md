# Spec: Phrase notes

> **Status:** Draft
> **Branch:** `claude/sharp-fermi-q9whml`

## Goal

Let a phrase in a Word lesson carry one short note in English, for the few places where the Hungarian
and the English seem to disagree. Write the first one, for `Itt vagy!`.

## Background

A problem report from the app (build `ab74ffd`) asked whether `Itt vagy!` = "There you are!" is wrong,
because `itt` means "here" and `ott` means "there".

The line is right: you say it when you have found someone and they are beside you. `Ott vagy!` means
"You're over there!". But the app never explains this, so a careful learner takes it for a mistake.
Phrases in Word lessons have nowhere to put an explanation.

## Requirements

### Must have
- [ ] A phrase in `WORD_LESSONS[].phrases` may have an optional `note`: one or two short sentences in English
- [ ] The note shows under the answer after **Check**, whether the answer was right or wrong
- [ ] It never shows before Check, because it can give the answer away
- [ ] A phrase without a note looks exactly as it does today
- [ ] `p-hide-words-2` (`Itt vagy!`) gets this note:

> Itt means here. Hungarian says "you're here", because they're right beside you.

### Out of scope
- Notes on any other phrase. Add one only when the Hungarian and English seem to disagree
- The same line in the Hide and seek scene and in Stage 2 (see Open questions)
- Notes in lesson drafts and `src/content/built/`
- Any change to the Hungarian, the English, the pronunciation guide or the audio

## Design

- **Data:** `note` is a new optional field on the phrase in `src/content/stage-1.mjs`.
- **Screen:** `WordPhrase` in `src/App.jsx` shows `phrase.note` below `Result` once there is a result.
  Plain text in the existing colours, with no new button or tap.
- **State:** none. Nothing new is saved.

```
        How do you say:
       There you are!

        [ Itt ] [ vagy ]

  Itt vagy!
  itt vody
  Itt means here. Hungarian says "you're here",
  because they're right beside you.

  [          Next          ]
```

## Implementation tasks

- [ ] Show `phrase.note` after Check in `WordPhrase`
- [ ] Add the note to `p-hide-words-2`
- [ ] Make `scripts/validate-curriculum.mjs` fail on a `note` that is empty or over 100 characters
- [ ] Add `note` to the `WORD_LESSONS[]` schema in `docs/app-map.md`
- [ ] Run the `hungarian-teacher` skill on the note
- [ ] Check the screen at phone size, with a right and a wrong answer, and run `npm run build`

## Open questions

- Should the note also show when `Itt vagy!` comes up in the Hide and seek scene or in Stage 2?
  Suggested: no. The Word lesson comes first on the Path, so once is enough. *Tom*

## Acceptance criteria

- [ ] In Hide and seek words, the note appears after Check on `Itt vagy!`, for a right and a wrong answer
- [ ] The note is not on screen before Check
- [ ] `Látom a lábad!`, in the same lesson, looks the same as before
- [ ] On a small phone (360 × 640) the note and the Next button both fit without overlapping
- [ ] `npm run build` passes, including `validate:curriculum`
