# Artwork source

The app's pictures and icon, drawn from code. The app never loads these files: it ships the
`.webp` and `.png` files exported to `public/`.

**To draw or fix a picture, use the `scene-art` skill** (`.claude/skills/scene-art/SKILL.md`). It has the
rules, the problems already solved, and the command that draws, compares and exports.

| File | What it draws |
|---|---|
| `sheet.webp` | The picture sheet: everything there is to reuse, with its name. Look here first |
| `cast.ts` | The parent, the child, their hands, and room pieces. Every scene uses it |
| `props.ts` | Every other thing: furniture, clothes, the cat, food, outdoors |
| `<name>Scene.ts` | One scene's pictures, `public/art/<name>/` |
| `propSheet.ts` | The picture sheet |
| `logo.ts` | The app icon |

Drawn with [anidoodle](https://github.com/alexgreensh/anidoodle), Copyright 2026 Alex Greenshpun,
Apache-2.0. The brush helpers in `cast.ts` are adapted (modified) from its `midCentury.ts`.
anidoodle must never appear in `package.json`.

The icon is the middle 1000 x 1000 pixels of `logo.ts`; the drawing command does not export it.
When the icon changes, give the files in `public/` new names and update `manifest.json` and `index.html`.
Phones can keep the old icon when the name stays the same.

`test-icon/` holds the test site's icon: the same picture on yellow with a TEST band. `vite.config.js` swaps it in, with the
name "Magyar TEST", for `--mode accounts-test` builds only. A new icon in `public/` needs a new one here.
