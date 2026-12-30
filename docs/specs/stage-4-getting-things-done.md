# Spec: Stage 4, "Getting things done"

> **Status:** In Progress
> **Branch:** `claude/festive-wright-cmrh9f`

## Goal

Take Hungarian out of the house: handle a shop, a doctor, a school gate and a call to grandma. Roughly the end of A2.

## Background

Words and patterns are in the [course map](../curriculum/course-map/stage-4.md). Tools, rules and the new step kind are in the
[groundwork](stages-4-to-8-groundwork.md). This spec says what to change in the map, and what each Level must get right.

## Requirements

### Must have
- [ ] Eight Levels, each ending with "Your own words"
- [x] The map changes below, if Tom agrees
- [x] Every Stage 3 word back in 8 steps by the end of this Stage. 859 returns are owed
- [ ] The threads in [path-to-b2](path-to-b2.md) reach their Stage 4 line: `Maradjunk még egy kicsit!`, `Még nem mostam meg.`, `Nem megyünk, mert esik.`
- [ ] Look back at the end, across all eight Levels

### Out of scope
- `ha` bargains, would and could as patterns. They open Stage 5. `Tudna segíteni?` is learned whole
- Telling an adult what to do politely (`Üljön le!`). The learner may hear one, taught by name

## Design

### Map changes to agree

| Change | Why |
|---|---|
| **Move At the school gate from 4.5 to 4.2** | It teaches polite forms, and the shop and doctor need them. In the present order a doctor would say "te" to a parent |
| Add pattern **Let's**: `Pakoljunk el együtt!` to 4.1 | No Stage teaches it, and the plan's own Stage 4 line, `Maradjunk még egy kicsit!`, needs it |
| Add pattern **At someone's** (-nál/-nél): `Az orvosnál vagyunk.` to the doctor Level | Missing from all eight Stages. Stage 3 teaches to and from people, but not being there |
| Add pattern **Going to fetch it** (-ért): `Elmegyek kenyérért.` to the shop Level | Also missing |
| Add pattern **We do it, the one we mean**: `Felhívjuk nagymamát!` to the call Level | Stage 3 teaches I and you for this. We is never taught |
| Bring `ért` (understand) forward from 5.3 and `magyarul` from 8.12, and add `angolul`, all to `Tudna segíteni?` | "I don't understand" and "in Hungarian" are needed on the first day out |
| Bring `dolgozik` (work) from 7.4 to 4.1, and `lakik` (live) from 5.5 to the school gate | Two of the first things a stranger asks |
| Add `vacsora` (supper) to 4.1, `negyed` and `háromnegyed` to 4.8, `vécé` and `fürdőszoba` to 4.8 | Everyday words in no Stage. Quarter hours were promised for Stage 3 and left out |
| Hungarian review: `köszön` means "say hello, greet", not "thank" | `köszönöm` is the thank you. See [the review](../curriculum/stage-4-to-8-review.md) |

After these the Stage has 92 steps, 248 words and 28 patterns, plus one "Your own words" in each Level and the Look back: 101 in all.

### What each Level must get right

| Level | The hard part | How to handle it |
|---|---|---|
| 4.1 We do it together | Four verb endings in one Level | Same few verbs all the way through: `elpakol`, `keres`, `eszik`. We, they, we did, let's |
| 4.2 At the school gate | Polite "you" uses the he/she form | Start from `Kér egy kávét?` beside the known `Kérsz?`. Every adult in this Level is polite |
| 4.3 At the shop | -val copies the last letter: `busszal`, `késsel`. One thing after a number | Teach shape changes by name. Prices only in round hundreds |
| 4.4 At the doctor's | Body words change shape: `torkom`, `orrom` | Two body parts a step. The doctor talks to the child as "te" and to the parent politely |
| 4.5 May I? | -hat/-het, and answering no kindly | The child asks, the parent gives a reason with `mert` |
| 4.6 Calling grandma | `Hiányzol`, `Tetszik`: the person moves | Whole phrases first, then the swap. `Szeretlek` early, because it will be used that night |
| 4.7 Bigger, better, best | `szebb`, `jobb`, `több` are irregular | Regular ones first, the odd three by name |
| 4.8 Finding the way | Place words follow the thing: `a ház mögött` | Hide-and-seek before street directions |

### Pictures

Wanted: a **market stall**, a **doctor's room**, and **grandma on a video call**. School gate, street, park and home use the scenes there are.
Agree the three before drawing.

Drawn as concepts, with their frames, in [scene-art-stages-4-to-8](scene-art-stages-4-to-8.md): market, doctor, call.

## Implementation tasks

- [x] Map changes
- [x] Draft 4.1 and 4.2, then `hungarian-teacher`
- [ ] Tom reads the English of 4.1 and 4.2, then of the rest
- [x] Draft and review 4.3 to 4.5
- [x] Draft and review 4.6 to 4.8, and the Look back
- [x] `owed` list for Stage 3 down to none
- [x] New endings in `src/shared/endings.mjs`
- [x] Three pictures: `market`, `doctor`, `call`
- [ ] Build and clips, once Tom approves
- [ ] Every new step played at 375 x 620, with right and wrong answers. A trial build was opened and played for up to 12 screens a step; repeat on the real one
- [ ] Docs and step counts

## Open questions

None left. The shop is a Hungarian market with forints, the suggested answer. The call is to a grandma and grandpa who are generic: they don't look like anyone real.

## Acceptance criteria

- [ ] The groundwork's checks pass with no figure changed beyond its table
- [ ] After the Stage, the learner can do each Level's "Can" line in "Your own words"
- [ ] A fluent speaker, if one can be found, chats for ten minutes and compares it with A2. The plan asks for this at Stages 4, 6 and 8
