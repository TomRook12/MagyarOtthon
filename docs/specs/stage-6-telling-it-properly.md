# Spec: Stage 6, "Telling it properly"

> **Status:** In Progress (plan approved by Tom 2026-12-30)
> **Branch:** `claude/festive-wright-cmrh9f`

## Goal

Tell a story, pass on what someone said, and plan a trip. The learner now holds the floor for more than one sentence. Roughly the end of B1.

## Background

Words and patterns are in the [course map](../curriculum/course-map/stage-6.md); shared tools and rules in the
[groundwork](stages-4-to-8-groundwork.md). Needs [Stage 5](stage-5-why-if-because.md)'s drafts.

## Requirements

### Must have
- [ ] Eleven Levels. From here "Your own words" is a retelling of three sentences or more
- [ ] Each story can be retold from its pictures or from four key words
- [ ] Word order taught as meaning: the learner chooses between two correct orders, and hears what each one stresses
- [ ] The threads reach their Stage 6 line: `Még aludt, amikor hazaértem.`, `Miután megvacsoráztunk, mesét olvastam.`, `Azt mondta, hogy fáj a hasa.`
- [ ] Look back at the end: one evening told from start to finish

### Out of scope
- Opinions about the news. 6.9 only retells it

## Design

### Map changes to agree

| Change | Why |
|---|---|
| Add `rám` (at me) to 6.6 | The pattern's own example uses it, and no step teaches it |
| Bring `egyszerű` (simple) from 8.2 to 6.10 | It belongs in explaining how to do something |
| Hungarian review: `nem szabad késni` becomes `nem szabad elkésni` (6.10), and the English of `válaszol` and `szalad` | More natural. See [the review](../curriculum/stage-4-to-8-review.md) |

Still 122 steps, now 350 words and 33 patterns, plus eleven "Your own words" and the Look back: 134 in all.

### What each Level must get right

| Level | The hard part | How to handle it |
|---|---|---|
| 6.1 When I got home | `amikor`, `miután`, `mielőtt`, `amíg` in one Level | One joining word a step, on the same evening |
| 6.2 She said that… | "Whether" is a small -e on the verb: `jössz-e` | Hungarian keeps the speaker's own tense. Say so plainly, because English changes it |
| 6.3 It's him I mean | Word order carries the stress. The part before the verb moves | A mystery: who ate the cake? Every wrong order answers a different question. See below |
| 6.4 Planning a trip | `múlva`, `ezelőtt`, `mire` | A plan that keeps changing |
| 6.5 Once upon a time | `Sírva`, `békává`: forms rarely said, often read aloud | Heard first in the tale, then said. Aim for reading a real picture book |
| 6.6 How I felt | Which ending each feeling takes | Teach the feeling with its ending: `félek a…tól`, `büszke…ra` |
| 6.7 How long, since when | Dates, and `éve` against `óta` | The family's own dates |
| 6.8 When I was little | `kellett kelnem`, `maradhattunk` | Both reuse Stage 4 patterns in the past |
| 6.9 What's in the news | "It was closed" is said as "they closed it" | Local, small news. War and disaster words are taught, but no story is about them |
| 6.10 How to do it | Several steps in order | A recipe, with one step in the wrong place |
| 6.11 Looking ahead | `hátha`, `alig várom` | What the child wants to be, this week |

**Two right answers.** Build questions accept other word orders as equally good. In 6.3 the order is the lesson, so a question there must accept only the
order that fits what was asked, and explain the other one instead of calling it wrong Hungarian. The draft format already lists the orders it accepts (`also`),
so this needs a rule for the writer, not new code: no `also` in the focus step unless the stress is the same.

### Pictures

Wanted: **three frames of one folk tale** for 6.5, and **a suitcase being packed**. The mystery uses the baking scene.

Drawn as concepts, with their frames, in [scene-art-stages-4-to-8](scene-art-stages-4-to-8.md): suitcase, tale.

## Implementation tasks

- [x] Map changes
- [x] Draft and review 6.1 to 6.3. Word order gets a second review of its own
- [x] Draft and review 6.4 to 6.7
- [x] Draft and review 6.8 to 6.11, and the Look back
- [x] Key words for retelling in the draft format, and a last story screen that uses them
- [ ] `owed` list for Stage 5 down to none
- [ ] New endings, build, clips, pictures. Built and clips made; live 2027-01-01 (#94). New pictures still to do
- [x] Every new step played at 375 x 620, with right and wrong answers. 2026-12-31: twice each, once mostly right and once at random; all finish, no page errors
- [ ] Docs and step counts

## Open questions

- Is there a Hungarian picture book at home? 6.5 could lead up to its words. *Tom*
- ~~Where did the grandparents grow up?~~ Tom: it doesn't matter, a village is fine

## Acceptance criteria

- [ ] The groundwork's checks pass
- [ ] In 6.3 every question has one order that fits, and the note says what the other would mean
- [ ] The learner can retell any story of the Stage in three sentences without the text
