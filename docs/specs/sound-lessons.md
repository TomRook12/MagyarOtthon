# Sound lessons

**Status:** In Progress
**Asked for by:** Tom, 26 December 2026: "Let's start by teaching pronunciation, the Hungarian specific ones especially… work them into the start"

## Overview

A new first level on the path, "The sounds": five short lessons for adults on the Hungarian letters an
English reader gets wrong, and on what the pronunciation guide under each word means. Nothing taught this before.

## Requirements

- [ ] Five lessons before "First words", in this order: s sz cs c j; gy ny ty zs r; a á e é; ö ő ü ű; ó í ú, doubled letters, stress
- [ ] Each sound shows the letter, how the guide writes it, one plain tip, and an example word with its clip
- [ ] Example words come from the scenes where possible (`SOUND_WORDS` holds the rest)
- [ ] Exercises: fill in the missing letters by ear; choose how a word is said; tell two real words apart by ear (só/szó, vagy/vágy, örül/őrül, kerek/kérek)
- [ ] A miss comes back once. "I know these" skips to the questions. Nothing is locked
- [ ] Without sound, an exercise that needs hearing shows the guide instead, so no lesson can get stuck
- [ ] A sounds page lists every sound to look up again, opened from Your Hungarian
- [ ] Runs are saved in `wordLessons`; sounds are not scheduled for practice and do not count as words

### Out of scope

Recording the learner and scoring it (`docs/specs/speech-evaluation.md`). Clips of bare letters: the voice only reads words well.

## Implementation tasks

- [x] Data (`SOUND_WORDS`, `SOUND_LESSONS`) and pure rules (`buildSoundLesson`, `cutWord`)
- [ ] Lesson player, path steps, sounds page
- [ ] Validator rules
- [ ] Language review
- [ ] Clips for `SOUND_WORDS`
- [ ] Independent test
- [ ] Ask before publishing

## Acceptance criteria

- [ ] All five lessons can be finished with right answers, wrong answers and "I know these"
- [ ] Fits 375 x 620 without scrolling inside a lesson, 44 px targets, 4.5:1 text contrast, works offline
- [ ] Someone already past the first level keeps all progress; the new level is offered, not forced
- [ ] The validator and build pass, with no dependency added
