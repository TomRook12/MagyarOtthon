# Artwork source

The app's pictures and icon, drawn from code. The app never loads these files: it ships the
`.webp` and `.png` files exported to `public/`.

| File | What it draws |
|---|---|
| `cast.ts` | The parent, the child, their hands, and room pieces. Every scene uses it |
| `<name>Scene.ts` | One scene's pictures, `public/art/<name>/` |
| `logo.ts` | The app icon |

Drawn with [anidoodle](https://github.com/alexgreensh/anidoodle), Copyright 2026 Alex Greenshpun,
Apache-2.0. The brush helpers in `cast.ts` are adapted (modified) from its `midCentury.ts`.

## Rules for a new scene

- Characters come only from `cast.ts`: `k.parent`, `k.child`, `k.parentArm`, `k.childArm`,
  `k.foldedArms`. Never draw a face, an arm or a hand in a scene file.
- An arm needs a wrist position (`to`), a hand (`open`, `flat`, `grip`, `fist`, `point`, `rest`)
  and, if "out" looks wrong, an `elbow` direction. Its length is fixed, so keep targets in reach.
- To put a character behind something, draw them first, then the thing, then `parentArm` or
  `childArm` in front.
- `legs: "none"` is only for a body hidden down to the floor (behind the bath or the sofa). Under a
  table or a bed the floor shows, so the legs must too: `"stand"`, or `"sit"` with `k.seat` behind them.
  If the upper body leans or slumps, draw the legs in a second pass with `k.clip` (see `homeworkScene.ts`).
- Keep the furniture's own legs clear of a character's legs, or one hides the other.
- Every frame of a scene shares one background. Only what the story changes should change.
- Big furniture stands in the foreground, legs at about y 900. Nobody stands in front of a thing a line names.
- A hand hanging from a raised elbow looks broken. Stretch the arm towards the thing, elbow "down".
- Outline straight-edged things with `k.box`. `L` rounds corners off.
- If a character puts something on or picks it up, it is gone from where it was.
- Look at each frame at full size and check the hands before exporting.

## Redraw

Work outside this repo. anidoodle must never appear in `package.json`.

```bash
node <anidoodle>/skills/anidoodle/engine/tools/scaffold.mjs ~/art --still bathScene --size 1080x1000
cp art/*.ts ~/art/src/canvas-core/
cd ~/art && npm install && npx playwright-core install chromium
node tools/still.mjs bathScene --frames 0,30,60,90,120 --out out/bath-{frame}.png
```

Each further scene needs its own host page: copy `src/hosts/page-bathScene.ts` and change the name.
Export frames as WebP at quality 80, about 60 KB each. The icon is the middle 1000 x 1000 pixels.
