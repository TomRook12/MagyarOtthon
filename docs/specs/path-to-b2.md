# Spec: The path to B2

> **Status:** In Progress (part A approved 2026-12-28; parts B and C are not)
> **Branch:** `claude/great-knuth-u643u5`

## Goal

Grow the Path from its present 26 steps into a course that can carry a parent to B2 speaking, through family life, with
every idea introduced simply and built up slowly.

## Background

Tom, 2026-12-28: keep the ethos of usable family phrases; take the learner to B2; don't rush; give enough learning time
at each stage; never introduce an idea cold at a higher level. B2 is a yardstick, not a syllabus.

The [assessment](../curriculum/cefr-assessment.md) puts the end of today's Path partway into A1. This spec is the plan
for the rest: the shape, the rules that keep it gradual, and a small first piece to build.

## Requirements

### Must have
- [ ] Eight Stages, each with a plain "I can" goal and its own learning time
- [ ] **Threads**: every recurring idea has a written route from first meeting to free use
- [ ] The build fails if a step uses a word or pattern not yet introduced
- [ ] One new kind of thing per step: new words, or a new pattern, never both
- [ ] Steps with nothing new in them, at least one in every five
- [ ] The learner answers as well as instructs, from Stage 2 on
- [ ] Review that still works with thousands of items
- [ ] Existing progress kept, nothing locked, still works offline

### Nice to have
- [ ] "Where did I meet this?" on any word, showing its thread

### Out of scope
- Points, streaks, percentages, pass marks, accounts
- An official B2 verdict. The app can't judge free speech
- Reading and writing as goals in themselves
- Writing all eight Stages now. Each gets its own spec

## Design

### 1. Threads: how nothing arrives cold

A thread is one idea and the steps it climbs. Each idea goes through the same six moves:

| Move | What happens | Example with `még` |
|---|---|---|
| Meet | Hear it, see it, say it alone | `még` |
| Use | One fixed phrase | `Egyél még!` |
| Swap | Same frame, different known words | `Kérsz még levest?` `Kérsz még tejet?` |
| Mix | Joined with another thread | `Még nem vagyok kész.` |
| Stretch | Moves to another topic or a longer sentence | `Még aludt, amikor hazaértem.` |
| Own | The learner chooses it unprompted, in a chat | their own words |

Three threads, all the way up. (S1 to S8 are the Stages in the next section.)

| | `még` (more, still, yet) | `meg-` (finishing an action) | asking and giving reasons |
|---|---|---|---|
| S1 | `Egyél még!` | `Kóstold meg!` | |
| S2 | `Kérsz még tejet?` | `Nem találom.` / `Megvan!` | `Miért sírsz?` |
| S3 | `Még nem vagyok kész.` | `Megmostad a kezed?` | `Mert fáradt vagyok.` |
| S4 | `Maradjunk még egy kicsit!` | `Még nem mostam meg.` | `Nem megyünk, mert esik.` |
| S5 | `Ha még éhes vagy, van leves.` | `Ha megmosod a kezed, kapsz almát.` | `Azért sír, mert elfáradt.` |
| S6 | `Még aludt, amikor hazaértem.` | `Miután megvacsoráztunk, meséltem neki.` | `Azt mondta, hogy fáj a hasa.` |
| S7 | `Még ha fáradt is vagyok, mesélek neki.` | `Meg kellett volna kérdeznem.` | `Szerintem azért nehéz neki, mert új az iskola.` |
| S8 | `Még mindig azt gondolom, hogy jobb lett volna otthon maradni.` | `Meg tudlak érteni, de nem értek egyet.` | `Az a gond, hogy egyikünk sem ér rá.` |

Two pairs deserve care, because an English ear hears them as one word: **`még`** (more, still) and **`meg`** (the
"finished" prefix), and **`vagy`** (you are) and **`vagy`** (or). So "taste it" is `Kóstold meg!`, with a short e, while
"eat some more" is `Egyél még!`. The app has both already but never puts them side by side. It should, early.

### 2. The Stages

A Stage holds several Levels, and a Level holds 8 to 12 steps. Today's five Levels become Stage 1, unchanged.

| Stage | I can… | Roughly | New ideas, in order |
|---|---|---|---|
| **1. First words** (built) | run a bedtime or a bath in short lines | into A1 | commands, `itt`, `hol`, `nem`, `még` |
| **2. Asking and answering** | ask what you want, say what I have, like and need | A1 done | `kérsz`/`kérek`, object -t, `mi`/`ki`/`mikor`/`hány`/`miért`, numbers and time, I/you verbs, `van`/`nincs`, my/your opened up, in/on, plurals, `ne` |
| **3. Our day** | say what happened today and what's next | A2 begun | past tense (I, you, he/she), `már`/`még nem`, `mert`, `majd` and `fogok`, to/from places, want/can/must with a verb, `a`/`egy` and the two verb endings (`kérek`/`kérem`) |
| **4. Getting things done** | handle a shop, a doctor, a school gate, a call to grandma | A2 done | we/they, may I (`-hat/-het`), with (`-val/-vel`), comparing, `kell` + my ending, `-lak/-lek`, polite forms |
| **5. Why, if and because** | explain, promise, bargain, comfort | B1 begun | `ha`, would/could, `hogy`, asking someone to do something, `aki`/`ami`, `ezért`, `mégis` |
| **6. Telling it properly** | tell a story, pass on what someone said, plan a trip | B1 done | `amikor`/`miután`/`amíg`, reported speech, word order for emphasis, feelings, retelling |
| **7. What I think** | give a view on family matters and back it up | towards B2 | `szerintem`, `bár`, `pedig`, `hiába`, would have/should have, describing people and things in more detail |
| **8. Holding my own** | talk with Hungarian adults at normal speed, disagree kindly, find another way to say it | B2 speaking | conceding, persuading, summing up, `egyébként`, `szóval`, `ugye`, getting someone to do things (`-tat/-tet`), abstract nouns, idiom |

**Topics widen the way family life does.** The child in the room (1–2), the family's day (3), the world outside (4), hard
moments and bargaining (5), stories and grandparents (6), your partner after bedtime: money, school, screens, moving
house (7), friends at dinner (8). The child also grows: a small child in Stage 1, one who argues back by Stage 7. Every
Stage revisits the bath, dinner and bedtime, so early ideas are met again in richer sentences.

### 3. Enough time at each stage

| Stage | Steps | Words known by the end | Hours in the app, running total |
|---|---|---|---|
| 1 | 26 | 54 | 6 |
| 2 | 50 | 124 | 20 |
| 3 | 78 | 320 | 48 |
| 4 | 101 | 568 | 79 |
| 5 | 120 | 866 | 127 |
| 6 | 133 | 1,214 | 187 |
| 7 | 144 | 1,583 | 264 |
| 8 | 167 | 1,993 | 355 |

Updated 2026-12-30 from the [course map](../curriculum/course-map/stage-3.md), which places every word. It counts dictionary words, not their forms. The steps include one "Your own words" in each Level from Stage 4.

These are planning figures, not promises. They assume about 2 to 3 new words a step on average, steps that grow from about 4
minutes to 8, and three times as long on repeats and review as on first runs. At 15 minutes a day, 355 hours is about
**four years**.

**That is not enough for B2 by itself.** Published estimates are 500 to 600 hours for an average
language, and Hungarian takes English speakers longer. The rest has to be Hungarian spoken at home, which is what the
app is for. So "Tonight" stays at the centre and grows with the learner: one line in Stage 1, a two-minute chat in
Stage 5, an evening's conversation in Stage 8.

2,000 words is a target for words the learner can *say* about family life. They will need to understand more.

### 4. What a step can be

| Step | For | From | New pictures? |
|---|---|---|---|
| Sound lesson, Word lesson, Scene | as today | S1 | Scenes only |
| **Pattern lesson** | one new pattern, only known words. Hear three examples, then make new ones | S2 | No |
| **Mix** | nothing new. Old ideas meet in new sentences, across topics | S2 | No |
| **Chat** | the other person asks, *you* answer, and what they say next depends on it | S2 | No, reuses people |
| **Story** | listen to 30 to 90 seconds, answer, then retell it from pictures (retelling from S3) | S2 | Mostly reused |
| **Your own words** | a prompt, record yourself, compare with two model answers, mark how it went | S4 | No |
| **Look back** | end of a Stage: one long chat using all of it. Advice only, not a gate | S2 | No |

A typical Level: words, pattern, mix, scene or chat, words, pattern, story, mix.

### 5. Rules the build checks

| Rule | Check |
|---|---|
| T1 Nothing cold | Every word and pattern in a step was introduced in an earlier step, or is that step's one new thing |
| T2 One new thing | A step adds words (7 at most) or one pattern, never both |
| T3 It comes back | A new item appears again within 3 steps, again within 10, and in at least 8 steps in all by the end of the next Stage |
| T4 It moves | Those appearances are in at least 3 different sentences and 2 topics |
| T5 Breathing room | At least 1 step in 5 introduces nothing |
| T6 Gentle length | Average sentence length grows by no more than half a word from one Level to the next |
| T7 Both sides | From Stage 2, at least a third of what the learner says is answers or statements, not commands |
| T8 No dead ends | Every thread names its next Stage, or says that it is finished |

T1 extends today's rule P4 from words to patterns. For that, each phrase lists the patterns it uses. Stage 1 would fail
T3 and T7 as it stands. It is exempt, and Stage 2 is planned to bring its words back.

### 6. The first Level of Stage 2, in full

To show the size of the steps. Hungarian is a draft until `hungarian-teacher` and a fluent speaker have seen it.

**"Do you want some more?"** Already known: `még`, `kérek`, `nem`, `igen`, `leves`, `itt`, `hol`, `jó`.

| # | Step | New | Lines |
|---|---|---|---|
| 1 | Words: On the table | `alma`, `tej`, `sajt`, `kenyér` | `Itt a tej!` `Hol a sajt?` `Jó a kenyér!` |
| 2 | Pattern: Do you want…? | `kérsz` beside `kérek` | `Kérsz még?` · `Igen, kérek még!` · `Nem kérek!` |
| 3 | Mix: `még` or `meg`? | nothing | `Kóstold meg!` · `Egyél még!` · `Kérsz még?` |
| 4 | Pattern: The thing you want | -t: `sajtot`, `tejet`, `levest`, `almát`, `macit`, `cicát` | `Kérek sajtot!` · `Kérsz tejet?` |
| 5 | Mix: Some more | nothing | `Kérsz még levest?` · `Kérek még almát!` |
| 6 | Chat: Breakfast | nothing | The child: `Kérek még tejet!` You offer, they refuse, you offer something else |
| 7 | Pattern: This or that | `vagy` (or) | `Sajtot vagy almát?` · `Kérsz tejet vagy levest?` |
| 8 | Story: The cat's breakfast | nothing | A short story from known words. The cat gets the cheese |
| 9 | Mix: Bedtime again | nothing | `Hol a tej?` · `Kérsz macit vagy cicát?` |

Nine steps, five of them with nothing new. `kenyér` waits before taking its -t, because it changes shape
(`kenyeret`); so does `víz` (`vizet`). Irregular ones come later as their own small step.

**Changed while building:** step 7 keeps the ordinary word order, so `vagy` is the only new thing in it. The cat's
reply uses no `és`, which has not been taught. A pattern is recognised in a phrase by its spelling (a `find` rule), not
by a hand-written label, so a phrase cannot be added with its label forgotten. Two rules were added: T9 (every question
can be answered and every chat ends) and T10 (review stays under 15 minutes a day).

### 7. What has to change underneath

| Problem | Now | Proposed |
|---|---|---|
| **Review can't keep up** | The longest gap is 35 days and Practice takes 8 at a time. One round a day keeps up with about 280 items, which Stage 2 would pass | Add gaps of 90 and 180 days. Review whole sentences and credit every word in them |
| **Every item reviewed the same way** | The same line returns | Bring a word back in a sentence the learner hasn't seen, from words they know |
| **Home only offers the next new step** | Practice is reached from Progress | When enough is due, Home offers review first |
| **Downloads** | The whole app is fetched again on every update. Fine at 8 MB | Fetch audio by Stage and keep unchanged files. About 820 steps could need 50 MB or more |
| **One file** | `App.jsx` is 3,866 lines, past the 3,000 at which decision 002 says to look again | Move course content to `src/content/`, one file per Stage. Screens and logic stay in `App.jsx`. Needs a decision record |
| **Speaking hints** | Every line needs a hand-made entry (ADR 0011) | Keep hints for Stages 1 and 2. Later, record and compare only |

**Word practice** stays until its material is used. Its good lines (`Megmostad már a kezed?`, `Mosd meg, mert
piszkos!`) become the bath steps of Stages 3 to 6. Its A1–C1 labels should go, since they promise more than they mean.

### 8. Knowing whether it works

- **In the app:** Look back at the end of each Stage. "I could / nearly / not yet" against the Stage's goals.
- **At home:** was it said? Tonight already asks.
- **Outside:** a fluent speaker chats for ten minutes at the end of Stages 2, 4, 6 and 8 and compares with the CEFR
  grid. This is the only honest check of the level. For a certificate, a recognised exam.

## Implementation tasks

Only part A is for approval now. Stop after it and use it at home for a week.

**A. Foundation and one Level**
- [x] Decision record: course content in `src/content/`
- [x] ADR: Stages, threads and the longer review schedule
- [x] Move the present Path data, with no change the user can see
- [x] Patterns on phrases, `threads` list, rules T1 to T8 in `validate-curriculum.mjs`
- [x] Pattern lesson, Mix and Chat
- [x] Review by sentence, with 90- and 180-day gaps
- [x] The nine steps above, reviewed and with clips. Story in its simplest form
- [x] Update `CONTEXT.md` (Stage, Thread, Pattern, Mix, Chat, Story), `docs/app-map.md`, `docs/architecture.md`

**B. Rest of Stage 2**, in its own spec, changed by what the trial shows. Downloads by Stage come here.

**C. Stages 3 to 8.** Stages 4 to 8 have draft specs, starting with the [groundwork](stages-4-to-8-groundwork.md). Words and patterns are placed in the [course map](../curriculum/course-map/stage-3.md), and shared parts in [course-architecture](course-architecture.md).

## Open questions

- ~~Who can be the fluent speaker?~~ Tom's partner (2026-12-28). They check the Hungarian before part B, not before the trial.
- Is one parent the learner, or both? If both, the partner chats in Stage 7 can be done together. *Tom, before Stage 5*
- How old are the children? It decides when the child in the scenes grows up. *Tom, before Stage 3*

## Acceptance criteria

Part A:
- [x] A learner who has finished the present Path can do all nine steps without meeting an unexplained word or pattern
- [x] The build fails when a test phrase with an untaught pattern is added
- [x] Saved progress from the live version loads with nothing lost
- [x] A simulated learner with 500 known items has no more than 15 minutes of review a day
- [x] Works offline and at 375 x 620
- [ ] After a week: opened on four days without a reminder, and one new line said at home
