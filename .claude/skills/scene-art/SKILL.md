---
name: scene-art
description: |
  Draws and fixes the illustrated scene pictures (public/art/) from the shared people and props in art/, so every scene has the same style and nobody is missing legs or fingers.

  TRIGGER this skill when:
  - A new scene, frame or picture is needed for MOMENTS[] in src/content/stage-1.mjs
  - Something looks wrong in a picture: missing legs, odd hands or fingers, an arm bent wrongly, a thing in the wrong place
  - A file in art/ is changed, or someone asks for a new prop, pose, outfit or mood

  Do NOT use for the inline SVG icons of the word lessons (ADR 0007), or for audio (hungarian-voice).
---

# Scene art

Pictures are drawn by code in `art/` and shipped as `public/art/<scene>/<frame>.webp`, 1080 x 1000.

| File | Holds |
|---|---|
| `art/sheet.webp` | **Look at this first.** Every pose, hand, mood, outfit and prop, with its name |
| `art/cast.ts` | The parent, the child, hands, outfits (`TEE`, `PYJAMAS`, `COAT`), colours (`PAL`), wall, floor, window, rug, shadow |
| `people(k)` in `cast.ts` | The other grown-ups: partner, grandma, grandpa, doctor, seller. Each is the parent with `as:` for hair, clothes and extras |
| `art/props.ts` | Every other thing. Each has a comment saying what its position means |
| `art/<name>Scene.ts` | One scene: which people and props, where, in which frame |
| `art/wordPics.ts` | Words drawn alone, one short entry each. Listed in the same order in `src/shared/word-pictures.mjs` |
| `art/propSheet.ts` | Draws the sheet |

## Drawing command

```bash
node .claude/skills/scene-art/draw.mjs dinner            # check, draw, compare with what is shipped
node .claude/skills/scene-art/draw.mjs --export dinner   # the same, then write the .webp files
node .claude/skills/scene-art/draw.mjs --export sheet    # redraw art/sheet.webp
node .claude/skills/scene-art/draw.mjs --export words --only alma,tej    # words drawn alone; no --only draws them all
```

`--export` also writes `public/art/words/<word>.webp`, a close-up for every word whose `pic` is in that scene. Export the
scene again after changing a word's `pic` or its spot.

No name draws everything, in about two minutes. The first run fetches anidoodle into a folder outside the
repo; it must never appear in `package.json` (ADR 0008). It needs Chromium: if none is found, run
`npx playwright-core install chromium` in the `stage` folder it prints, or set `CHROME_PATH`.

Memory short, because clips are being recorded? Put `SCENE_ART_JOBS=2` before the command.

## Making a word picture

For a word in no scene. Only words someone who can't read would name: not *but*, *maybe* or *Thursday*.

1. Add the word's id to `src/shared/word-pictures.mjs`, and to the list and the `switch` in `art/wordPics.ts`, in the same order.
2. The picture is the middle square, x 40 to 1040. One thing, large. No letters or numbers: a number is that many ducks.
3. A pair (*big, small*) shows the same two things twice, with the other one faded by `k.veil`. A feeling or an action is the child, doing it.
4. Draw, then look at `words-sheet.png`, which shows each at 84 pixels too, the size on the answer buttons. Then look full size.
5. Test it: give someone the pictures by number, without the words, then the lesson's other words to pick from. Redraw or drop any they miss or doubt.
6. `--export`, then `npm run validate:curriculum`, and play the lesson at 375 px wide.

## Making a scene

1. **Read `art/sheet.webp`** and list what the scene can reuse. A new scene needs an approved spec first (`CLAUDE.md`).
2. **Plan the frames.** Four or five, each a moment one line is said in. The first is usually the child refusing
   (`k.crossChild` and `crossMarks`). Every frame shares one room; only what the story changes should change.
3. **Copy the nearest scene file** as a start: `dinnerScene.ts` for people at a table, `hideScene.ts` for a room,
   `parkScene.ts` for outdoors. Export must be `<name>Scene`.
4. **Draw with `cast.ts` and `props.ts` only.** A new thing goes into `props.ts` with an anchor and a comment, and
   gets a cell in `propSheet.ts`. Never draw a thing, a face or a hand in a scene file.
5. **Run the command, then open every full-size frame** and go through the checks below. Phone size hides mistakes.
   A chat or story needs a picture that shows what its lines name. Borrow a scene only when that is true: Tom reported a
   breakfast with no food in it. `kitchenScene.ts` holds the kitchen table for several lessons, each using its own frames.
6. **Export.** Add the frames, `alt` text and tap `spots` to `MOMENTS[]` in `src/content/stage-1.mjs`. If a picture changed, check its spots and
   `alt` still fit. Run `npm run validate:curriculum` and `npm run build`, and look at the scene in the app at 375 px wide.
7. If shipped pictures change, show the person the `<scene>-compare.png` files.

## Layout that works

- Floor line at y 740. Standing face: parent y 300 (feet 884), child y 520 (feet 904). Seated child at a dinner table: y 430.
- Big furniture stands in the foreground, feet at about y 900. Nobody stands in front of a thing a line names.
- Things to tap need space of their own: the middle of a spot must belong to it alone (validator rule M18).
- Never put words in a picture. Never use a colour that is not in `PAL` or mixed from it with `mix`.

## Drawing order

Room, furniture behind people, people, furniture in front, things, then the arms and hands that touch them.
A character with `left` or `right` draws that arm at once; leave it out and call `k.parentArm` or `k.childArm` later to
put the arm in front.

## Problems already solved

| Problem | Answer |
|---|---|
| Nobody has legs under a table or bed | If the floor shows, the legs show. `legs` must be given: `"stand"`, `"sit"`, or `{ hiddenBy: "the sofa" }`, only for something solid down to the floor. The command stops without it |
| Sitting on nothing | Draw `stool` or `chair` before the person. Seated feet may hang above the floor for the child, never for the parent |
| Legs lost behind a table leg or chair leg | Leave a gap. `chair` with `w: 164` clears the child's legs |
| Body leans or slumps, and the feet move too | Two passes: `k.clip` the upper half with `hiddenBy`, and the lower half with the legs where the feet really are. See `homeworkScene.ts`, and "tucked" in `bedScene.ts` |
| Clipped legs show a cut edge | Keep them inside the furniture that hides the cut |
| Wrong, missing or fused fingers | Only the six poses: `open` wave or reach, `flat` laid on something, `grip` over an edge, `fist` round a handle, `point`, `rest` relaxed or side on. The thumb is on the right side already; `thumb` flips it |
| Hand hidden by what it holds | Arm, thing, then `k.childHand` for the fingers alone. For a handle: the thing, then the arm with `fist` |
| Two people holding hands | The child's arm with `rest`, then the parent's with `fist` over its fingers, wrists about 55 apart. See `parkScene.ts` |
| Hands over the face go behind the head | `armsFirst: true`, mood `hidden` |
| A hand hanging from a raised elbow | Stretch the arm towards the thing, elbow `"down"` |
| Arm too short | Its length is fixed. Move the person or the thing, never stretch it. `to` is the wrist; the hand reaches about 45 further for the parent, 38 for the child |
| A hand seems to grow out of the shoulder or sleeve | The wrist is too near the shoulder, so the sleeve hides the forearm. The command stops below 34 degrees of elbow. Move `to` away: at least 41 for the child, 63 for a grown-up |
| Folded arms in a long sleeve look like one floating hand | `k.foldedArms` shades the sleeves, adds cuffs and shows both hands |
| Folded arms cover the chin | `k.crossChild` draws the head again on top |
| Chin on the table | `k.chinOnArms` |
| Furniture has round corners | Outline with `k.box`. `k.L` rounds corners off |
| Small shapes look scribbled | `k.Q`, the calmer pen |
| A moved prop falls apart | Move it with its x, y, s or `k.place`, never `ctx.translate`: the pen resets it |
| The same thing in two places | If someone picks it up or puts it on, it is gone from where it was. The child's shoes match in every frame |
| Two versions of one thing | The family has one cat, one table, one kind of chair, one bed. Add a pose or an option, not a second one |

## Checks for every full-size frame

- [ ] Each person: two arms, two hands, and two legs down to the floor or to a seat
- [ ] Each hand touches what it should, fingers in front, and no arm passes through a thing
- [ ] Nothing important is covered, cut off or drawn twice
- [ ] Same room, clothes and props as the frame before, except for what the story changed
- [ ] Style matches the sheet: flat colour, loose ink line, paper grain
