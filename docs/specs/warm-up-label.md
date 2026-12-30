# Spec: Name the warm-up

> **Status:** Draft
> **Branch:** `claude/eager-galileo-rvmspl`

## Goal

Make it obvious that the one or two lines before a scene are a warm-up from earlier scenes, so nobody
thinks they have opened the wrong lesson.

## Background

Reported from the app on 2026-12-30 (build bdf01e6). Hide and seek opened on a bath picture and
"Itt a kacsa!". The Hungarian is right. The problem is that nothing on the screen says why it is there.

`MomentPlayer` starts with up to two due lines (`getDueLines`, ADR 0009). `SayCheck` shows each with its own
scene's picture. The step's name, "Warm-up", exists in the code but is only used in problem reports.

## Requirements

### Must have
- [ ] Every warm-up screen before a scene has a band above the picture, visible before anything is tapped.
- [ ] The band says: Warm-up, which one of how many, the scene the line comes from, why it is back, and the
      scene that comes next.
- [ ] With one line due, there is no "1 of 1".
- [ ] When the line is from the scene being opened (possible on a replay), it says "A line you know" and does not
      name the scene twice.
- [ ] No extra tap, and no scrolling on a 375 × 620 screen, before or after "Show me".

### Out of scope
- Which lines come back, how many, and when (ADR 0009).
- Practice, which shares `SayCheck` but is opened on purpose from a button that says what it is.
- Your turn, which uses the scene's own lines.
- Any new or changed Hungarian.

## Design

A mustard band across the full width, between the progress row and the picture:

> **Warm-up · 1 of 2**
> A line from Getting into the bath, to keep it fresh. Next: Hide and seek

Top row: today. Bottom row: a working trial of this design at 375 × 620, not merged.

![Before and after](assets/warm-up-label/before-after.webp)

- `LessonFrame` and `SayCheck` take an optional `label`, drawn above the picture. Other callers pass nothing
  and do not change.
- `MomentPlayer` passes a small `WarmupLabel` in the `warm` phase only. It already has the line's scene
  (`item.moment.title`), the position and the scene to come.
- Colours come from `C`. No new state, no stats change.

**Considered instead: an opening card** ("Warm-up first: 2 lines you know", then Start). It is a louder
introduction, but adds a tap to almost every scene, and the bath picture that follows is still unlabelled.

## Implementation tasks

- [ ] Add `label` to `LessonFrame` and `SayCheck`
- [ ] Add `WarmupLabel` and pass it from `MomentPlayer`
- [ ] Check with one line due, two lines due, and a line from the same scene, at 375 × 620 and 390 × 760
- [ ] Check the longest scene titles still fit
- [ ] Compare all other screens with `scripts/screens.mjs`: none should change
- [ ] Update `CONTEXT.md` and `docs/app-map.md` if a term or section changes

## Open questions

- Is the band enough, or is the opening card wanted as well? — *Tom, before building*

## Acceptance criteria

- [ ] Opening Hide and seek with bath lines due says it is a warm-up, before anything is tapped
- [ ] Opening a scene with nothing due looks the same as today
- [ ] `npm run build` passes
