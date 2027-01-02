---
name: lesson-builder
description: |
  Writes and builds Levels of the Path (word lessons, patterns, mixes, chats, stories) from the course map, so any agent can add lessons that fit the whole course from first words to B2.

  TRIGGER this skill when:
  - Someone asks for a new lesson, step, Level or Stage, or says "build Level 3.2", "write the next lessons", "carry on with the course"
  - A word or pattern should be added, moved or removed anywhere in the course
  - A draft in docs/curriculum/lessons/ needs changing, checking or turning into app data

  Do NOT use for: translation review (hungarian-teacher), clips (hungarian-voice), pictures (scene-art), or the old Word practice LESSONS[] in src/App.jsx.
---

# Lesson builder

A Level goes through four stages, and each has its own gate. Do only the ones you were asked for.

| Stage | You make | Gate |
|---|---|---|
| 1. Map | Words and patterns, placed | `node scripts/course-map.mjs` passes, its room check included, and Tom agrees to any change |
| 2. Draft | `docs/curriculum/lessons/N.N.md` | `node scripts/design-check.mjs N.N` says "Design OK" |
| 3. Review | Corrected draft, recorded in `reviews.json` | `hungarian-teacher`. No speaker is available, so this is the only review. Then Tom approves |
| 4. Build | `src/content/built/stage-N.mjs`, by script; clips; new pictures | `npm run build` passes, and the Level is played on a phone-sized screen |

**Everything is proved in design. The build should never be the first to find a fault.** `design-check.mjs` runs every rule the app is held to on
the plan and the drafts, in a trial copy, before anyone reviews or reads them. `review-lessons.mjs` won't record or approve a Level that fails.
If a rule can only fail after the build, that is a gap in the design check: close it there first, then fix the lesson.

| Part of the design check | What it proves |
|---|---|
| 1. The plan | Each word has one home, and each Stage has room to bring the words of the Stage before back |
| 2. Draft rules | T1, T2, T5, T6, T7, chats, stories, pictures and frames that exist |
| 3. Returning words | T3 by pace: each Level brings back its share of the Stage before, so nothing piles up until the Stage is finished |
| 4. The app's rules | The app's own validator on a trial build. Only clips and approval are left for later |

**Never build a draft that Tom has not approved. Say "checked by AI", never "checked by a speaker".**
Merging to `main` publishes the app: ask each time.

## 1. Start from the map

```bash
node scripts/course-map.mjs level 3.2     # what to teach, and what must come back
node scripts/course-map.mjs known 3.2     # every word you may use
node scripts/check-lessons.mjs pace 3.2   # this Level's share of returning words, most needed first. Works before the Level is written
node scripts/check-lessons.mjs owed 3.1   # every word from earlier Levels that still needs more appearances
node scripts/course-map.mjs find kert     # where a word lives
```

- The map decides the words and patterns. **Don't choose your own.** If one doesn't work, change the map first, say why, and re-run both checks.
- A word has one home. To move it, cut it from one line and paste it in another. `#2` marks a second word spelt the same (`fél` half, `fél#2` be afraid).
- Brackets hold the form a word is first taught in, when that isn't the dictionary form: `csinál (csinálsz)=do, make`.
- A step has at most seven new words, or one pattern with at most three small words of its own. Never both.

## 2. Write the draft

One file for each Level. `docs/curriculum/lessons/2.4.md` shows the shape, but its chat and story are older and simpler than what is asked for here:

```
# 3.4 Where are you going?

## p into | Into, onto | outside
- sub: Two endings for going somewhere            one short line under the title. Every step has one
- note: one plain sentence about what the ending does
- form: vizet < víz = water (with -t)          a shape that must be taught by name, because the word changes
- built: boltba < bolt + into                  a known word with an ending already taught
- say: Megyek a boltba! = I'm going to the shop!
- also: a boltba megyek                         another word order that is just as good, small letters, no marks
- gap: már / még                                only for a small word: the word to leave out, then the wrong choices
- heard: Hova mész? = Where are you going?     said by the other person. Only in chats, stories and scenes: anywhere else the check refuses it

## c on-the-bus | On the bus | outside          each heard line, then exactly two replies the learner can choose from
- heard: Messze van még? = Is it still far?
- say: Nem, közel van! = No, it's near!
- say: Igen, nagyon messze! = Yes, very far! @window # She sighs, very loudly.      @ picture frame, # what happens next

## t the-lost-ball | The ball that went home | outside
- heard: ...
- question: Where was the ball? = At home / In the park / On the bus     the right answer first, in English
- keys: labda / utca / kutya                                              from Stage 6: 3 to 5 known words to retell it with
```

Kinds: `w` words, `p` pattern, `x` mix, `m` scene, `c` chat, `t` story, `b` look back, `o` your own words. Lines: `tell`, `ask`, `say`, `heard`.
Word lists are **not** repeated in the draft. They come from the map. The last part of a heading is the topic: use the Level's own, or one from an earlier Level.

Two words spelt the same: write `#2` after the second one, as in the map (`Az#2 a fiú`, `built: félek < fél#2 + i-do-you-do`). The app never shows it.
A chat ends by offering three or four of its shortest replies to say at home. Give it some that stand on their own, or write `- tonight: none` where that would be wrong, as in the grief chat of 8.7.
A chat or story names its picture with `- scene: <art folder>`. A pattern, a mix and a look back name one to open on, with its frame: `- scene: market @pay`. Mind the window: no night sky for breakfast. Look at `art/sheet.webp` for the ones there are.
The picture must show who the chat or story is about and its main thing: Grandpa's soup needs Grandpa and soup. Read each line against the frame's `alt` text. If no scene fits, say what needs drawing; don't borrow one that shows something else.

`form` is only for a shape that can't be worked out: `volt < van`, `vizet < víz`. If a taught ending explains it, it is `built`, and a word lesson
can't use an ending before its pattern step. In a pattern step, show the ending on words the learner already knows well. At most 6 new shapes a step, both kinds together.

A Level is about 11 or 12 steps. Take the words and patterns in the map's order, and place a chat, a story and two mixes between them.
A revision Level (`- revision` in the map, as 8.11 and 8.12) teaches nothing new: mixes, a chat, a story and Your own words, all moments of one plot. Plan one when a Stage owes more returns than natural lines can carry, about 240 a Level. Work that out halfway through the Stage, not at its end.
Never leave more than four new steps in a row. A chat or story works best once the words and patterns it needs are in.

What makes a good Level:

- **Someone would say it at home.** Each line should be useful this week to a parent, child or partner. If you can't picture who says it, drop it.
- **Write scenes, not samples.** Before each step decide who is talking, where, and what they want. `Milyen volt az új tanár, vicces?` belongs to a moment. `Az osztály nagy!` ("The class is big!") only shows a word, so
  leave it out. Same for bare one-word lines, and for the same sentence with one word swapped.
- **Six or so lines a step**, all different. More is not better.
- **Bring words back on purpose.** Each new word must return within 3 steps, again within steps 4 to 10, and in 8 steps in all by the end of the next Stage.
  **Before writing, run `pace N.N` and share its words out over your steps**: about 1.3 returns a line, in a mix, chat or story as much as in a word step.
  One word in one step is one return, however often it is said there. Use a word of the last Stage wherever an old, easy one would do (`szomszéd` or `számla`, not
  `kutya` and `tej` again). Stage 5 was first written on old words, and passed every other check while 192 words of Stage 4 fell short.
- **Practise endings.** Put old words in new endings: at most 3 new `built` forms a step in Stage 2, and 6 later.
- **Answer as well as instruct.** At least a third of the lines are `say`.
- **Grow slowly.** The average line grows by half a word at most from one Level to the next.
- **Chats have choices.** 5 to 7 turns in Stages 2 to 4, and more later (see the table). Both replies must make sense, and the next heard line must fit either. Something small and funny should go wrong.
- **Stories are 7 to 12 heard lines** (more from Stage 5) that tell one little story: someone wants something, it goes wrong, and it turns out near the end.

From Stage 4 every Level also has one **Your own words** (`o`), after its story. It brings nothing new. The learner answers a prompt aloud, then hears two model answers:

```
## o what-we-did | Your own words | home
- sub: Say it your way
- scene: dinner
- prompt: Tell your partner what you all did today.        plain English, no Hungarian in it
- lean: elpakol / együtt / utána                known words to lean on, two or three
- short: Együtt elpakoltunk. = We tidied up together.
- full: ... = ...                               three or four lines, more than `short`
```

Figures by Stage, agreed with Tom in `docs/specs/stages-4-to-8-groundwork.md` and held in `scripts/lesson-format.mjs`. **Never change them to make a draft pass.**

| Stage | 2, 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|
| Words in a line, average by the end | 5.1 | 5.8 | 6.5 | 7.3 | 8 | 8.5 |
| Longest line to build from tiles | none | 10 | 11 | 12 | 13 | 14 |
| Chat turns | 5 to 7 | 5 to 7 | 5 to 8 | 6 to 8 | 6 to 10 | 8 to 10 |
| Story, heard lines | 7 to 12 | 7 to 12 | 8 to 14 | 10 to 16 | 10 to 16 | 10 to 18 |

**Passing the check is not the goal.** It can't tell a good line from a dull one: the first draft made with this skill passed, and was thrown away. When it passes, read the Level through as a tired parent would, and rewrite every line you wouldn't say.
Then check each ending: vowel harmony, `-om` or `-ok`, and in the past `-tam` or `-ottam`.

While writing, run `node scripts/check-lessons.mjs N.N`, which takes a second. When it passes, run `node scripts/design-check.mjs N.N`, which takes a few minutes.
A new Level can upset the one before it, so run both without a number before you finish.

When a check fails, change the lines. **Never loosen a rule or a check to pass.** If a rule seems wrong, stop and ask Tom, with the numbers.

## 3. Review

Always run the `hungarian-teacher` skill on a finished draft, and again after changing a line. It checks spelling, reads every line, tests a second reader
with planted mistakes, and records the review in `docs/curriculum/lessons/reviews.json`. Without that record the Level can't be built.
A sub-agent that only drafts must say in its report that the review is still to do. Tom is not fluent: give him the doubts, not the whole Level to check.

**Changing a draft that already passed.** A swap can push out a word that was coming back, there or for the Level before. Compare the counts before and
after, and check the Level before too. Then read every changed line on its own: fitting words in is what makes lines sound forced.

## 4. Build an approved Level

When Tom has said yes to a Level, run `node scripts/review-lessons.mjs approve 4.1`. The build leaves out every Level without it. If a line's English changes after that, the yes no longer counts and he reads the changed lines again. **Only Tom's own yes counts.**

A Level is data only, so you should not need to touch `App.jsx` or `src/shared/`. If you do, stop and say what is missing.

```bash
node scripts/build-lessons.mjs            # writes src/content/built/stage-N.mjs. Refuses an unreviewed Level, leaves out an unapproved one
node scripts/build-lessons.mjs --draft    # the same without the review, to try a Level out. The validator still fails
node scripts/build-lessons.mjs --gaps     # every missing-word question. Read them: only one answer may be right
npm run validate:curriculum -- --verbose  # every rule, about 15 seconds
```

1. **Never edit a file in `built/`.** Change the draft, review it, build again. The validator fails if they differ.
2. The script works out ids, pronunciation guides (`scripts/pronounce.mjs`), wrong choices, chat turns and the words with endings (`SHAPES`).
   It also writes the lesson list, `built/outline.mjs`, which puts a new Stage in the app. Nothing else needs adding.
3. A new ending needs a line in `src/shared/endings.mjs`, or "What does the ending do?" never asks about it.
4. A new picture needs Tom's agreement, then `scene-art`, then an entry in `src/shared/pictures.mjs`.
5. Make clips with `hungarian-voice` (`--stage sN --new`) in the background, and report any it could not verify.
6. Run `npm run build`. If a rule fails here that passed in design, add it to `design-check.mjs` before anything else. Then play every new step in a phone-sized browser (375 x 620) to the end. The rules can't see a blank screen.
7. Update the spec's tasks with `spec-tracker`, and `docs/app-map.md` if a field changed.

## Several agents at once

- One agent for each Level, and each writes only its own `N.N.md`. Nobody edits the map: they report changes they want, and the main session makes them.
- Neighbouring Levels depend on each other for returning words, so draft a Stage in order, or run the check again when all are in and fix the gaps.
- Only the main session edits `src/content/`, `src/shared/` and `App.jsx`, and only it commits.
- Tell each agent: the Level number, its share of returning words, to follow this skill's parts 1 and 2 only, and to report the last lines of the design check, any doubtful
  Hungarian, and what it did not do. A draft that fails the design check goes back to its agent; it is not a finished draft.
- Follow Tom's `agent-job-log` skill for which model to use.
