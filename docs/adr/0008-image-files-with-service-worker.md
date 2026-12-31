# ADR 0008 — Scene Pictures Are Image Files, Cached by a Service Worker

**Status:** Accepted. Supersedes [ADR 0007](0007-inline-svg-icons.md) for scene pictures only.
**Date:** 2026-12-26

## Context

ADR 0007 kept every icon inline as SVG because there was no service worker, and an image file
would be missing offline. The "Say it tonight" lesson needs real pictures: one scene with
several frames of the same two characters, drawn once and shown at phone width. Inline SVG for
that would sit in the JS bundle and be hard to keep in one style.

The app is meant to be used offline (`CLAUDE.md`). That rule still holds, so the pictures must be
cached too.

## Decision

- Scene pictures are `.webp` files under `public/art/<art>/<frame>.webp`. Audio clips are `.mp3`
  files under `public/audio/<audio>/<line>.mp3`.
- A hand-written `sw.js` with no library pre-caches the app shell, the font, every frame and every
  clip. It is scoped to `/MagyarOtthon/` and deletes only its own caches.
- Inline SVG icons stay for the old word lessons. ADR 0007 still applies to them.
- Artwork is drawn with [anidoodle](https://github.com/alexgreensh/anidoodle) (Apache-2.0) as an
  authoring tool. It is never a dependency: it does not appear in `package.json`, and the app
  ships plain `.webp` files.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Keep inline SVG for scenes | Hard to keep one painted style across frames; scene code would grow with every picture |
| Base64 images in `App.jsx` | Makes the single file very large; the file is meant to stay readable |
| Images with no service worker | Pictures would vanish offline, against the offline rule in `CLAUDE.md` |
| Ship anidoodle at runtime | Adds a dependency the project rules forbid; the output is static anyway |

## Consequences

- Adding a picture means adding a file under `public/art/` and a frame name in `MOMENTS[]`.
  `validate-curriculum.mjs` (rule M14) fails when a named frame or clip is missing.
- The build output now contains `sw.js`. A cached old version can be replaced on the next open,
  so the service worker must delete only its own caches.
- Old word lessons keep inline icons. Two icon systems exist until the word lessons are retired.

## Note, 2026-12-31: words drawn alone

A word picture used to be a close-up of a scene. Most words of Stages 2 to 4 are in no scene, so there is now a second kind: one thing
alone on a plain background, one entry a word in `art/wordPics.ts`. Same people, props, colours and tool, and the same kind of file in
`public/art/words/`, so nothing changes for the app or for offline use.
