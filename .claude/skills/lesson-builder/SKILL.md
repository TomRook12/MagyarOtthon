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
| 1. Map | Words and patterns, placed | `node scripts/course-map.mjs` passes, and Tom agrees to any change |
| 2. Draft | `docs/curriculum/lessons/N.N.md` | `node scripts/check-lessons.mjs` passes |
| 3. Review | Corrected draft | `hungarian-teacher`, then a **person** who speaks Hungarian. Then Tom approves |
| 4. Build | Data in `src/content/`, clips | `npm run build` passes, and the Level is played on a phone-sized screen |

**Never build a draft that Tom has not approved. Never say a person has read the Hungarian unless Tom says so.**
Merging to `main` publishes the app: ask each time.

## 1. Start from the map

```bash
node scripts/course-map.mjs level 3.2     # what to teach, and what must come back
node scripts/course-map.mjs known 3.2     # every word you may use
node scripts/check-lessons.mjs owed 3.1   # words from earlier Levels that still need more appearances
node scripts/course-map.mjs find kert     # where a word lives
```

- The map decides the words and patterns. **Don't choose your own.** If one doesn't work, change the map first, say why, and re-run both checks.
- A word has one home. To move it, cut it from one line and paste it in another. `#2` marks a second word spelt the same (`fél` half, `fél#2` be afraid).
- Brackets hold the form a word is first taught in, when that isn't the dictionary form: `csinál (csinálsz)=do, make`.
- A step has at most seven new words, or one pattern with at most three small words of its own. Never both.

## 2. Write the draft

Copy the shape of `docs/curriculum/lessons/2.4.md`. One file for each Level:

```
# 3.4 Where are you going?
> Draft. No fluent speaker has read it yet.

## p into | Into, onto | outside
- note: one plain sentence about what the ending does
- form: vizet < víz = water (with -t)          a shape that must be taught by name, because the word changes
- built: boltba < bolt + into                  a known word with an ending already taught
- say: Megyek a boltba! = I'm going to the shop!
- heard: Hova mész? = Where are you going?     said by the other person, in chats and stories
```

Kinds: `w` words, `p` pattern, `x` mix, `m` scene, `c` chat, `t` story, `b` look back. Lines: `tell`, `ask`, `say`, `heard`.
Word lists are **not** repeated in the draft. They come from the map.

A Level is about 11 or 12 steps. Take the words and patterns in the map's order, and place four steps with nothing new between them:

> words, pattern, **mix**, words, pattern, **chat**, words, pattern, **story**, words, **mix**

What makes a good Level:

- **Someone would say it at home.** Each line should be useful this week to a parent, child or partner. If you can't picture who says it, drop it.
- **Bring words back on purpose.** Each new word must return within 3 steps, again within steps 4 to 10, and in 8 steps in all. Use the `owed` list.
- **Practise endings.** Put old words in new endings: at most 3 new `built` forms a step in Stage 2, and 6 later.
- **Answer as well as instruct.** At least a third of the lines are `say`.
- **Grow slowly.** The average line grows by half a word at most from one Level to the next.
- **Chats have choices.** 5 to 7 turns, two replies each, and both must make sense. Something small and funny should go wrong.
- **Stories are 7 to 12 heard lines** from known words, with a turn near the end, and three questions.

When a check fails, change the lines. **Never loosen a rule or a check to pass.**

## 3. Review

1. Run `hungarian-teacher` over the draft.
2. For a second reader, hand a sub-agent a **copy** with five or six planted mistakes, and don't tell it which. Read its findings critically: some will be wrong.
   In three reviews they caught 10 of 12, and both misses were wrong word endings. So check endings yourself, one by one.
3. List what a person must check: any line you doubt, and all new clips. Give Tom the file, and end by asking for approval.

## 4. Build an approved Level

First look for `src/shared/`. **If it is there**, follow `docs/specs/course-architecture.md`: a Level is data only, so you should not need to touch `App.jsx` or `src/shared/`.
If you do, stop and say what is missing.

**If it is not there yet**, tell Tom that the shared parts are meant to come first. If he wants the Level anyway:

1. Read `docs/app-map.md`, section C4, for the fields. Copy the shape of the nearest step in `src/content/stage-2.mjs`.
2. Add words, sentences, lessons and the Level to the Stage's file. Never renumber or reuse an id. `STORAGE_KEY` stays as it is.
3. Add what the draft leaves out: `pr` guides (`hungarian-teacher` has the rules), `accept` for other right word orders, wrong choices, chat turns and notes, story questions.
4. Reuse pictures. Look at `art/sheet.webp` and the existing scenes. A new picture needs Tom's agreement, then `scene-art`.
5. Make clips with `hungarian-voice` in the background, and report any it could not verify.
6. Run `npm run build` (it runs the curriculum rules), `node scripts/course-map.mjs` and `node scripts/check-lessons.mjs`.
7. Play the whole Level at 390 x 760 with right answers and at 375 x 620 with wrong ones. Look at the screens. Nothing should scroll, and missed questions should come back.
8. Update the spec's tasks with `spec-tracker`, and `docs/app-map.md` if a field changed.

## Several agents at once

- One agent for each Level, and each writes only its own `N.N.md`. Nobody edits the map: they report changes they want, and the main session makes them.
- Neighbouring Levels depend on each other for returning words, so draft a Stage in order, or run the check again when all are in and fix the gaps.
- Only the main session edits `src/content/`, `src/shared/` and `App.jsx`, and only it commits.
- Tell each agent: the Level number, to follow this skill's parts 1 and 2 only, and to report the check's last lines, any doubtful Hungarian, and what it did not do.
- Follow Tom's `agent-job-log` skill for which model to use.
