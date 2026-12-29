# Spec: Stage 2, "Asking and answering", the other 41 steps

> **Status:** In progress. Approved by Tom, 2026-12-29.
> **Branch:** `claude/happy-faraday-stlerc`

**The Hungarian below is a draft until a fluent speaker has read it.** A script has checked that every line uses only
words taught by that point. An AI reviewer has read it too and found no wrong Hungarian, but it caught only five of the
six mistakes planted to test it. No person has read it.

## Goal

Finish Stage 2 of [the path to B2](path-to-b2.md), so that a parent can ask what a child wants, does, has and feels, and
answer the same questions back.

## Background

Stage 2 is planned at 50 steps and the first nine are live. This is part B of the plan, for the other 41.

I played the nine steps in a browser on 2026-12-29: once with right answers at 390 x 760, then with wrong ones (steps 1 to
5 at 390 x 760, 6 to 9 at 375 x 620). There were no errors, and missed pattern and mix questions came back. Two things to put right:

- The last screen of every Chat says "At the table, for real." The chats below also happen at the door and at bedtime.
- A missed Chat sentence or Story question is not asked again in that sitting. This spec leaves that alone: in a Chat it
  would break the conversation, and missed Chat words do come back in Practice.

**The week's trial, begun 2026-12-28, is not over.** What it shows can change this spec. See Open questions.

## What Tom decided, 2026-12-29

| Question | Answer |
|---|---|
| How many words? | Decided for the whole course ahead of time, not Level by Level. The [course map](../curriculum/course-map/stage-2.md) now places every word. Stage 2 ends at 124 dictionary words, plus the forms taught by name |
| May a known word take a known ending without being taught again? | Yes. Recognising a known word with an ending is an important skill, so it is also practised in its own right: see [the architecture](course-architecture.md), section 3 |
| Which order to build in? | Design everything first, then build. The shared parts in [the architecture](course-architecture.md) come before new Levels |

## Requirements

### Must have
- [x] 41 steps in four Levels, as in the lesson files below
- [ ] Every new idea the plan lists for Stage 2: `mi`/`ki`/`mikor`/`hány`/`miért`, numbers and time, more I/you verbs, `van`/`nincs` for having, my/your as a pattern, in/on, plurals, `ne`
- [x] Rules T1 to T10 pass, and none is loosened
- [ ] Look back at the end of the Stage: advice only, never a gate
- [x] Audio downloaded by Stage, with unchanged files kept after an update
- [ ] Saved progress kept. `STORAGE_KEY` stays `magyar-otthon-stats-v3`, and no id is renumbered or reused
- [x] ~~A fluent speaker has read each piece's lines~~ None is available (Tom, 2026-12-29). The `hungarian-teacher` review, recorded per Level, takes that place

### Nice to have
- [ ] Pictures for the new things (`könyv`, `autó`, `kulcs`…), from the props already in `art/`

### Out of scope
- New scenes. Chats and Stories reuse the pictures of the eight that exist
- Half past and quarter past, `hova` and `mész`, `mert`, `még nem`, the past tense, and `kérem` beside `kérek`. All are Stage 3
- `ez` and `ezt` as "this one", and `az` as "that"
- Recording yourself in the new step kinds

## Design

### The four Levels

Numbers run on from the nine built steps, and Levels from the six on Home. "Mix", "Chat" and "Story" steps bring nothing new.

| Level | Steps | Word lessons | Patterns | Nothing new |
|---|---|---|---|---|
| 7 What's this? | 10 to 19 | 4 | 2 | 4 |
| 8 What are you doing? | 20 to 30 | 4 | 3 | 4 |
| 9 Mine and yours | 31 to 40 | 2 | 4 | 4 |
| 10 Where is it? | 41 to 50 | 2 | 3 | 5 |
| **All** | **41** | **12** | **12** | **17** |

`built` marks a known word with a known ending. It is not counted as new.
The lesson files hold everything the learner says. Each Chat still needs its order of turns and its notes, and each Story its
three questions, all written at build time along with the pronunciation guides.

The lines themselves are in one file for each Level, so that there is only one copy to change:

| Level | Lines | By the end you can |
|---|---|---|
| 7 What's this? | [2.2](../curriculum/lessons/2.2.md) | ask who and what, count to five, and offer a choice |
| 8 What are you doing? | [2.3](../curriculum/lessons/2.3.md) | say what I'm doing and how I feel, and ask the same back |
| 9 Mine and yours | [2.4](../curriculum/lessons/2.4.md) | tell the time, and say what I have and haven't got |
| 10 Where is it? | [2.5](../curriculum/lessons/2.5.md) | say where things are, what I like and need, and stop someone |

`node scripts/check-lessons.mjs` checks them against the map and the rules.

### How the threads run

| Thread | Built | In these steps | Stage 3 |
|---|---|---|---|
| `még` more, still, yet | `Kérsz még tejet?` | `Itt van még egy!` (14), `Még éhes vagyok!` (22), `Kell még kenyér?` (42) | `Még nem vagyok kész.` |
| `meg` doing it properly | `Kóstold meg!` | `Megvan!` (38, 40, 45), `Ne fogd meg!` (48) | `Megmostad a kezed?` |
| Asking and giving reasons | none | `mi`, `ki` (10), `hány` (12), `mit` (16), `mikor`, `miért` (29) | `Mert fáradt vagyok.` |
| Object -t | `sajtot` | `banánt` (16), `vizet`, `kenyeret` (21) | `Megettem az almát.` |
| I and you | `kérek`, `kérsz` | -ok and -sz (24), -ol and -el (27) | Past tense, I and you |
| Having | `Nincs tej!` | my and your (34), `Van ceruzád?` (36) | `Volt egy kutyám.` |
| Numbers and time | none | One to ten (12, 31), `két` (13), `nyolckor` (32) | Half past, and what happened when |
| Many | none | `kulcsok` (39) | Plurals with -t |
| Where | `Hol a sajt?` | in (44), on (46) | to and from places |
| Stopping someone | none | `Ne csukd be!` (48) | `Ne sírj!`, `Ne fuss!` |

### Made from known parts

Today every form of a word has to be taught by name, with its own clip and its own place in review. That suited the first
Level, and it stops working once endings are patterns. So a form may be marked as **built**, with its plain word and its pattern.

- It counts as known once the learner has met both the word and the pattern. Rule T1 checks this.
- Only regular forms qualify. If the word changes shape (`vizet`, `kenyeret`), it is taught.
- At most three appear for the first time in one step, and each is heard before the learner has to build it.
- It has no clip of its own, because it is only ever met in a sentence. Reviewing it credits the plain word.
- **A new check makes up for it:** T3 and T4 now look only at words. They would look at patterns too, so a pattern must also
  come back within 3 steps, within 10, and in 8 steps by the end of the next Stage.

There are 18 built forms in these steps, beside 31 forms taught by name.

### Bringing words back

The script checked the rule "within 3 steps, and again within 10" for all 100 taught items, and every item that has
enough steps after it passes. It also checked T5 (breathing room), T6 (sentence length) and T7 (at least a third answers or
statements). I checked by reading that each of the 12 patterns returns the same way.

| | Level 6, built | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|
| Words in a sentence, on average | 3.0 | 3.5 | 3.6 | 3.8 | 3.9 |
| Answers and statements | 53% | 54% | 51% | 59% | 47% |

"In 8 steps by the end of the next Stage" can't be finished here. On average an item is already back in 4.4 later steps by
step 50. **Stage 3 has to supply about 410 more**, or about 6 old Stage 2 items in each of its 70 steps. That is a real demand on
Stage 3's lessons, and the `owed` list in the lesson check shows which words are due. I have not yet counted what the nine built steps need as well.

### Look back

A new step kind, `b`, played like a Chat but longer: ten to twelve turns through one evening, taking words from every Level.
At the end the learner marks each of the four "By the end" lines above as **I could**, **Nearly** or **Not yet**.

- Anything but "I could" shows two steps worth playing again. Nothing is scored or locked, and there is no pass mark.
- The answers are saved in a new `lookBacks` field, merged over the defaults like earlier additions, so old progress still loads.
- Finishing says plainly that it is the learner's own judgement, and suggests ten minutes' chat with a Hungarian speaker.

### Downloads by Stage

Now, any update makes the phone fetch all 285 files again. These steps add about 370 clips and 5 MB.

- The app, the pictures and Stage 1's sound are fetched on install, as now.
- Stage 2's sound is fetched in the background once the learner reaches the last Level of Stage 1, or opens any Stage 2
  step. Someone already in Stage 2 gets it with the update.
- Sound is kept in a store of its own, with a fingerprint for each file. An update fetches only what changed.
- Home shows one quiet line for each Stage: "Sound ready offline" or "Sound still downloading". If a clip is missing offline, the phone's
  own Hungarian voice reads it, as it does today.

This changes [ADR 0008](../adr/0008-image-files-with-service-worker.md), so it needs a new ADR.

### Things the build must handle

| Found in the code | What to do |
|---|---|
| Home would crash on a pattern with no word forms, because its small picture is taken from the forms. "I have, you have" (36) has none | Let a pattern name the word shown on its picture |
| `anya` and `kutya` are example words in the sound lessons, and the build refuses a word in both lists | Move the two into `WORDS`, with the same ids and clips |
| `vagy` followed by any word is read as "or", so `Éhes vagy ma?` would be misread | Tighten the `find` rule, and test it with both meanings |
| The -t pattern is found from a list of six words | Widen it to the new forms, without catching words such as `szeret` or `hat` |
| "At the table, for real." is fixed text | Give each Chat its own line |

## Implementation tasks

**Before piece 1:** the shared parts in [the architecture](course-architecture.md), the trial's result, and the fluent speaker's reading of Level 7. The nine live steps still need theirs too.

**Piece 1: Level 7 (steps 10 to 19)**
- [ ] Built forms, T3 and T4 for patterns, and proof that each new check fails on broken data
- [ ] The Chat closing line, the `vagy` rule, and `anya` and `kutya` moved
- [ ] Steps 10 to 19: content, `hungarian-teacher` review with planted mistakes, clips, checks
- [ ] Update `docs/app-map.md` and `CONTEXT.md`

**Piece 2: Levels 8 and 9 (steps 20 to 40)**
- [x] A picture word for patterns without forms
- [ ] Steps 20 to 40, as above

**Piece 3: Level 10 (steps 41 to 50)**
- [x] ADR and build for downloads by Stage
- [x] Look back
- [ ] Steps 41 to 50, as above
- [ ] Update `docs/architecture.md`, `docs/app-map.md`, `CONTEXT.md` and the step counts in `path-to-b2.md`

Each piece goes live only when Tom says so, since pushing to `main` publishes the app.

## Open questions

- How did the trial go: opened on four days without a reminder, and one new line said at home? *Tom, when the week is up*
  - **Opened, but no line said at home:** make the Tonight choice stronger before adding steps.
  - **Not opened:** stop and find out why. More steps won't fix it.
  - **Too easy or too slow:** join steps in Level 7 and keep the order.
- Which snacks, toys and rooms does your family really talk about? Any word here can be swapped for one you'd use more, as long as its forms are regular. *Tom, with approval*
- Can the fluent speaker read the four lesson files, one at a time? *Tom, before piece 1*

## Acceptance criteria

- [ ] A learner who has finished step 9 can do steps 10 to 50 in order without meeting an unexplained word or pattern
- [ ] `npm run build` passes with no rule loosened, and fails when a test line uses an untaught word, an untaught pattern, or a built form whose pattern has not been met
- [ ] Every new step done with right and with wrong answers at 375 x 620 and 390 x 760, including leaving half-way and Report half-way
- [ ] Every Chat reply can be reached, and every Chat ends
- [ ] Saved progress from the live version loads with nothing lost
- [ ] Stage 2 works offline once its sound is downloaded, and changing one clip makes the phone fetch one clip
- [x] Every line has passed the `hungarian-teacher` review. No speaker is available
- [ ] After Look back, that speaker chats with the learner for ten minutes and compares it with the A1 descriptors
