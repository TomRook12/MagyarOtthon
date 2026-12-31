# Spec: Stage 5, "Why, if and because"

> **Status:** In Progress
> **Branch:** `claude/festive-wright-cmrh9f`

## Goal

Explain, promise, bargain and comfort. This is where single sentences become two joined together. Roughly the start of B1.

## Background

Words and patterns are in the [course map](../curriculum/course-map/stage-5.md); shared tools and rules in the
[groundwork](stages-4-to-8-groundwork.md). Needs [Stage 4](stage-4-getting-things-done.md)'s drafts, because every Level brings back its words.

## Requirements

### Must have
- [ ] Ten Levels, each ending with "Your own words"
- [x] The map changes below. Tom agreed on 2026-12-30
- [ ] From 5.3 on, at least a third of the learner's lines join two ideas (`ha`, `hogy`, `mert`, `ezért`, `aki`)
- [ ] In every chat the child argues back at least once, and one reply gives a reason
- [ ] The threads reach their Stage 5 line: `Ha még éhes vagy, van leves.`, `Ha megmosod a kezed, kapsz almát.`, `Azért sír, mert elfáradt.`
- [ ] Look back at the end

### Out of scope
- "Would have" (Stage 7), and passing on what someone said (Stage 6)

## Design

### Map changes, agreed and made 2026-12-30

| Change | Why |
|---|---|
| Add pattern **About it** (-ról/-ről): `Miről beszélgettek?` to 5.3 | Stage 3 teaches this ending only as "off". Talking about things starts here |
| Add pattern **Politely telling**: `Üljön le!` to 5.4 | Next to `Azt akarom, hogy aludj`, which uses the same form. The map first uses it in 7.10, untaught |
| Bring `fontos` (important) from 7.1 to 5.4, and `érdekes` (interesting) from 8.1 to 5.3 | Common words that come years too late |
| `ért` and `lakik` leave, if Stage 4's changes are agreed | One home for each word |
| Hungarian review: `jut eszébe` becomes `eszébe jut` (5.3), and one English line in 5.9 | More natural. See [the review](../curriculum/stage-4-to-8-review.md) |

`fontos` arrives inside the "I want you to" step (`Fontos, hogy…`), because every word step in 5.4 is full.

After these the Stage has 112 steps, 300 words and 32 patterns, plus ten "Your own words" and the Look back: 123 in all.

### What each Level must get right

| Level | The hard part | How to handle it |
|---|---|---|
| 5.1 If you… | Both halves have a verb | Real bargains only: carrot and chocolate, one more story |
| 5.2 I would | `lennék`, `aludnék`, and -nék for everyone's verb | `Szeretnék` first, for a whole step. Then pretend games, where "would" is natural |
| 5.3 I know that… | `hogy`, and `azt` pointing ahead to it | `Azt hiszem, hogy…` as one piece before it is opened up |
| 5.4 I want you to… | The hardest forms so far: `aludj`, `menj`, `egyél`, `vidd` | Stage 1's commands are the same forms. Say so in the note, and start from those |
| 5.5 The one who… | `aki`, `akit`, `ami`, `amit` | "Who's that over there?" with a picture |
| 5.6 That's why | Cause before result, or after | The same two facts joined both ways |
| 5.7 All the same | `mégis`, and comfort that sounds natural | Under the bed, in the dark. Short lines on purpose |
| 5.8 Ours, yours, theirs | Many things owned: `játékaim` | One owner and one thing first |
| 5.9 Celebrations | Customs as well as words | Name days, St Nicholas and Easter sprinkling each get one plain sentence of background |
| 5.10 Eating out | Polite "would you" with a waiter | Built on Stage 4's polite forms |

### Pictures

Wanted: a **restaurant table** and a **birthday party**. "Under the bed" uses the bed scene.

Drawn as concepts, with their frames, in [scene-art-stages-4-to-8](scene-art-stages-4-to-8.md): restaurant, birthday.

## Implementation tasks

- [x] Map changes
- [x] Draft and review 5.1 to 5.4. Approved by Tom 2026-12-30
- [x] Draft and review 5.5 to 5.7
- [x] Draft and review 5.8 to 5.10, and the Look back
- [x] Joined ideas counted in `check-lessons.mjs`. A count, not a rule: 5.2, 5.8, 5.9 and 5.10 are under a third, and Tom approved them so
- [ ] `owed` list for Stage 4 down to none
- [ ] New endings, build, clips, two pictures
- [x] Every new step played at 375 x 620, with right and wrong answers. 2026-12-31: twice each, once mostly right and once at random; all finish, no page errors
- [ ] Docs and step counts

## Open questions

- ~~Is one parent learning, or both?~~ One learner at a time, so no pair chats. *Tom, 2026-12-30*
- ~~Which celebrations?~~ Name days, St Nicholas and Easter sprinkling, as planned. *Tom, 2026-12-30*

## Acceptance criteria

- [ ] The groundwork's checks pass, and the new one for joined ideas
- [ ] No verb form of "would" or "I want you to" appears before the step that teaches it
- [ ] The learner can refuse, give a reason and offer something else in one chat
