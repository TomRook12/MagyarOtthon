# Spec: Shared Scene Art and a Drawing Skill

> **Status:** In Progress (approved 2026-12-27)
> **Branch:** `claude/determined-goldberg-hrkvp9`

## Goal

New scenes should match the existing ones and reuse what is already drawn, without repeating drawing
mistakes that have already been solved.

## Background

On 2026-12-26 Tom reported that nobody in the dinner scene had legs. The same fault was in ten
pictures: four of dinner, five of homework and one of bed. All ten are fixed. The report also asked
for a central pool of artwork and a skill, so it does not happen again.

Two causes are still there:

- **Missing legs are silent.** `k.parent` draws no legs unless a scene asks for them.
- **Props live inside scenes.** `cast.ts` shares the two people, their hands and the room, but every
  other thing is drawn inside one scene. The grey cat is drawn twice (dress, hide), and so are the
  table (dinner, homework), the bed (bed, dress) and the chair (dinner, homework).

## Requirements

### Must have
- [x] One file of shared props, `art/props.ts`, used by all eight scenes
- [x] A scene cannot leave out legs by accident
- [x] A picture sheet showing every pose, hand, mood, outfit and prop with its name
- [x] A `scene-art` skill that covers a scene from idea to checked picture
- [x] One command that redraws scenes and exports them

### Nice to have
- [x] Side-by-side before and after pictures from the same command

### Out of scope
- New scenes, new characters or a change of style
- Any change to the app, or a new dependency. anidoodle stays outside the repo (ADR 0008)

## Design

### The pool

| File | Holds |
|---|---|
| `art/cast.ts` | People, hands, outfits and room pieces, as now |
| `art/props.ts` | New. Furniture: table, chair, bed, sofa, stool. Things: cat, teddy, bowl, spoon, pencil, book, sock, shoes, coat, bag, ball, duck. Outdoors: tree, bench, gate, swing, lamp |
| `art/sheet.webp` | New. The picture sheet, drawn from the two files above. Not shipped in the app |

Each prop takes a position and, where useful, a size and state (cat asleep, sitting or sniffing).
A prop only one scene uses still moves, so there is one place to look.

Moving a prop must not change its picture. Where two versions exist, one is kept and the other
scene is redrawn: the cat, table, bed and chair.

### Legs

`legs` becomes required for both people. `"none"` is replaced by `{ hiddenBy: "sofa" }`, so leaving
legs out takes a deliberate reason that a reviewer can check against the picture. The drawing
command runs the type check first, so a missing value stops the export.

### The skill

`.claude/skills/scene-art/SKILL.md`, triggered by a new or changed scene picture, or a report about one:

1. Look at the picture sheet and list what can be reused.
2. Lay out the scene: shared background, foreground furniture, speech and tap areas kept clear.
3. Draw with `cast.ts` and `props.ts` only. A new prop goes into `props.ts` and onto the sheet.
4. Redraw, then check every frame at full size against the list below.
5. Export, check tap spots and `alt` text in `MOMENTS[]`, run the validator, and look at it in the app.

It takes over the drawing rules now in `art/README.md`, so they are kept in one place:

| Problem already met | Rule |
|---|---|
| No legs under a table or bed | If the floor shows, the legs show |
| Legs hidden by furniture legs | Leave a gap between them |
| Leaning or slumping body | Draw the legs in their own pass, still on the floor |
| Wrong or missing fingers | Use the six hand poses only; never draw a hand in a scene |
| A hand hanging from a raised elbow | Stretch the arm towards the thing, elbow down |
| A hand behind what it holds | Draw person, then thing, then arm |
| Rounded corners on furniture | Outline with `k.box` |
| A thing in two places at once | If someone picks it up, it is gone from where it was |

## Implementation tasks

- [x] Move props into `art/props.ts`, keeping the pictures identical
- [ ] Merge the duplicated cat, table, bed and chair; redraw the scenes that change (merged and drawn; the 19 new pictures wait for Tom's OK before export)
- [x] Make `legs` required, with `hiddenBy`
- [x] Add the drawing and export command to the skill folder
- [x] Draw `art/sheet.webp`
- [x] Write the `scene-art` skill, and shorten `art/README.md` to point to it
- [x] Add the skill and the new files to `CLAUDE.md`

## Open questions

- None that block the work. Merging the duplicates slightly changes how some shipped pictures look;
  before and after pictures will be shown first. *Tom, during the work*

## Acceptance criteria

- [x] Frames whose props only moved are identical to before, compared pixel by pixel
- [x] No scene file draws a prop that belongs in the pool
- [x] Leaving out `legs` stops the drawing command with a clear message
- [x] A trial scene drawn with only the skill to go on matches the style and needs no new hand or leg code
- [x] `package.json` is unchanged

## Changes made while building

- **Moving props was proved safe.** All 39 frames were identical, pixel for pixel, after the move and
  before the merge. After the merge, bath, bed, door and park still match what is shipped.
- **The homework stools use the `stool` prop** from getting dressed, so that is one shared piece more than planned.
- **Small effects stay in the scenes:** wall tiles, water drops, sunlight and motion lines are not props.
- **The before and after pictures became part of the command,** not a nice-to-have.
- **The trial scene** (a story on the sofa, three frames) was drawn by the same session that wrote the skill,
  so it proves the pool more than the instructions. It is not kept in the repo.
