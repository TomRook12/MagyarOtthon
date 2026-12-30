# Spec: Pictures for Stages 4 to 8

> **Status:** Draft
> **Branch:** `claude/festive-wright-cmrh9f`

## Goal

Ten new scenes, 37 frames, so the grown-up conversations in Stages 4 to 8 have somewhere to happen, in the same drawn style as the twelve scenes in the app.

## Background

Today's scenes show one parent and one child at home, at school and in the park. From Stage 4 the learner also talks to a doctor, a stallholder, grandparents, a partner and friends. One picture of each scene has been drawn with anidoodle as a concept. **Nothing here is in the app.**

![The new people](scene-art-stages-4-to-8/cast.webp)

## Requirements

### Must have
- [ ] Every new grown-up is today's parent with different hair, clothes and extras. No second way of drawing a body, face or hand
- [ ] Existing pictures stay exactly as they are
- [ ] No words in any picture, and no colour that is not in `PAL` or mixed from it
- [ ] Each person looks the same in every scene they are in
- [ ] Every frame shows a moment one line is said in, and passes the `scene-art` checklist at full size
- [ ] anidoodle stays a drawing tool only, never in `package.json` (ADR 0008)

### Nice to have
- [ ] Close-ups for new words with a `pic`: scales, basket, plaster, candle, frog, suitcase

### Out of scope
- Moving pictures
- A picture of its own for every Level. Most Levels reuse a scene

## Design

### The people

| Person | How to know them | First seen |
|---|---|---|
| Partner | Short dark hair, beard, green jumper | S7 kitchen |
| Grandma | Grey bun, glasses, red jumper | S4 call |
| Grandpa | Bald, grey moustache, mustard jumper | S4 call |
| Doctor | Long dark hair, white coat, stethoscope | S4 doctor |
| Stallholder | Cap, moustache, green apron | S4 market |
| Waiter | Waistcoat and bow tie | S5 restaurant |
| Older child | Long hair, mustard hoodie, 0.84 of a grown-up's height | S5 birthday, then S7 |
| Two friends | One with long red hair, one with glasses and a pink jumper | S8 dinner |
| The poor man | Straw hat, patched brown clothes. Only in the tale | S6 tale |

All are one new option on `k.parent`: `as`, holding hair, cut, beard, moustache, glasses, top, legs, and what goes over the clothes.
A person given no `as` is drawn as before: with the option in place, all twelve existing scenes redrew "same as shipped".

### The scenes

Each has one room, and only what the story changes should change. **Bold** is the frame already drawn as a concept.

| Scene | Frames | New things to draw |
|---|---|---|
| S4 `market` | **choosing** · weighing · paying · the list left at home | stall and awning, crates, scales, basket |
| S4 `doctor` | **what hurts?** · listening to the chest · plaster on · Teddy's turn | couch, eye chart, plaster |
| S4 `call` | **waving** · only grandpa's forehead shows · showing a drawing · goodbye | screen |
| S5 `restaurant` | **ordering** · too hot to eat · the spill · the bill | cloth, plates, glass, pad |
| S5 `birthday` | **the cake arrives** · blowing · the candle relights · the present | balloons, hat, candles, present |
| S6 `suitcase` | **packing** · it won't shut · teddy is still inside, everyone is looking | suitcase, open and shut |
| S6 `tale` | **the poor man meets the frog** · the frog speaks · the frog becomes a prince | castle, frog, pond, prince's crown |
| S7 `night` | **talking it over** · disagreeing · laughing · one asleep at the table | mugs |
| S7 `phone` | **may I?** · the phone goes in the drawer · playing a board game | phone, board game |
| S8 `friends` | **all talking at once** · a toast · a quarrel · the guest who won't leave | glasses |

| Market | Doctor | Call |
|---|---|---|
| ![Market stall](scene-art-stages-4-to-8/market.webp) | ![Doctor's room](scene-art-stages-4-to-8/doctor.webp) | ![Video call](scene-art-stages-4-to-8/call.webp) |
| **Restaurant** | **Birthday** | **Suitcase** |
| ![Restaurant](scene-art-stages-4-to-8/restaurant.webp) | ![Birthday](scene-art-stages-4-to-8/birthday.webp) | ![Suitcase](scene-art-stages-4-to-8/suitcase.webp) |
| **Tale** | **Kitchen at night** | **The phone** |
| ![Folk tale](scene-art-stages-4-to-8/tale.webp) | ![Kitchen at night](scene-art-stages-4-to-8/night.webp) | ![Phone](scene-art-stages-4-to-8/phone.webp) |
| **Friends** | | |
| ![Friends at dinner](scene-art-stages-4-to-8/friends.webp) | | |

### Which picture each Level uses

Level numbers follow the Stage specs, with the school gate at 4.2. New scenes are in **bold**.

| Stage | Levels |
|---|---|
| 4 | 4.1 dinner · 4.2 school · 4.3 **market** · 4.4 **doctor** · 4.5 homework · 4.6 **call** · 4.7 park · 4.8 bus |
| 5 | 5.1 dinner · 5.2 rain · 5.3 hide · 5.4 door · 5.5 park · 5.6 rain · 5.7 bed · 5.8 hide · 5.9 **birthday** · 5.10 **restaurant** |
| 6 | 6.1 door · 6.2 school · 6.3 baking · 6.4 **suitcase** · 6.5 **tale** · 6.6 bed · 6.7 **birthday** · 6.8 **call** · 6.9 bus · 6.10 baking · 6.11 homework |
| 7 | 7.1 and 7.6 **phone** · 7.2, 7.3, 7.4 and 7.7 to 7.11 **night** · 7.5 school · 7.12 **call** |
| 8 | 8.1, 8.3, 8.4, 8.8, 8.10, 8.11, 8.13 and 8.14 **friends** · 8.2, 8.5, 8.7, 8.9 and 8.12 **night** · 8.6 door |

### Rules learned from the concepts

- Leave a hand's width between a grown-up's elbow and a wall of props. The body is 230 wide with the arms down
- At a table, four grown-ups fit at 260 apart, and no more. Give each one both arms
- A child on a high seat sits so that the knees are at the seat's edge and the feet hang
- The hanging lamp's glow is 260 wide: keep it off the window
- White clothes need the ink line on a pale wall. Give the doctor and waiter a coloured wall

### Where the concept drawings are

`scene-art-stages-4-to-8/` holds the eleven pictures and their source: `cast.patch` (the `as` option), `later.ts.txt` (people and
props) and `conceptScene.ts.txt` (the frames). They are kept out of `art/` until this spec is approved.

## Implementation tasks

- [ ] Agree the people, starting with the partner and the older child
- [ ] Apply `cast.patch`; move people into `cast.ts` and things into `props.ts`, each with a cell on the picture sheet
- [ ] Redraw all twelve existing scenes and check that each is "same as shipped"
- [ ] Stage 4: `market`, `doctor`, `call`, 12 frames
- [ ] Stage 5: `restaurant`, `birthday`, 8 frames
- [ ] Stage 6: `suitcase`, `tale`, 6 frames
- [ ] Stage 7: `night`, `phone`, 7 frames
- [ ] Stage 8: `friends`, 4 frames
- [ ] For each scene: checklist at full size, `alt` text, tap spots, and a look in the app at 375 px wide

Each Stage's pictures are drawn with that Stage, not all at once, so a change of mind costs one Stage.

## Open questions

- Is the second parent right as drawn: a bearded partner in green? *Tom*
- Older child: the new character here, or no older child at all? **I suggest the new character**, a sister who is also at the birthday in Stage 5. *Tom*
- Should grandma and grandpa look like the real ones? Hair, glasses and clothes are quick to change. *Tom*

## Acceptance criteria

- [ ] The twelve existing scenes are unchanged
- [ ] Every new frame passes the `scene-art` checklist
- [ ] Tom can name each person in the picture sheet without being told
