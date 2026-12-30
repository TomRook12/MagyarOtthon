# Spec: Name the practice before a scene

> **Status:** In Progress
> **Branch:** `claude/eager-galileo-rvmspl`

## Goal

Make it obvious that the one or two lines before a scene are practice from earlier scenes, so nobody
thinks they have opened the wrong lesson.

## Background

Reported from the app on 2026-12-30 (build bdf01e6). Hide and seek opened on a bath picture and
"Itt a kacsa!". The Hungarian is right. The problem is that nothing on the screen says why it is there.

`MomentPlayer` starts with up to two due lines (`getDueLines`, ADR 0009). `SayCheck` shows each with its own
scene's picture. The step's name, "Warm-up", exists in the code but is only used in problem reports.

Home already calls the same due lines "Daily practice", so the word is **Practice** in both places (Tom,
2026-12-30). Home's "Practice lesson" card replays a played scene, which is something else, so it becomes
**Repeat a lesson**.

## Requirements

### Must have
- [x] Every due-line screen before a scene has a band above the picture, visible before anything is tapped.
- [x] The band says: Practice, which one of how many, the scene the line comes from, why it is back, and the
      scene that comes next.
- [x] With one line due, there is no "1 of 1".
- [x] When the line is from the scene being opened (possible on a replay), it says "A line you know" and does not
      name the scene twice.
- [x] Problem reports name the step "Practice" too.
- [x] Home's "Practice lesson" card is called "Repeat a lesson".
- [x] The button at the end of a scene says "Repeat", not "Play again", to match (Tom, 2026-12-30).
- [x] No extra tap, and no scrolling on a 375 × 620 screen, before or after "Show me".

### Out of scope
- Which lines come back, how many, and when (ADR 0009).
- Practice, which shares `SayCheck` but is opened on purpose from a button that says what it is.
- Your turn, which uses the scene's own lines.
- Any new or changed Hungarian.

## Design

A mustard band across the full width, between the progress row and the picture:

> **Practice · 1 of 2**
> A line from Getting into the bath, to keep it fresh. Next: Hide and seek

Top row: today. Bottom row: the new screens, at 375 × 620.

![Before and after](assets/warm-up-label/before-after.webp)

- `LessonFrame` and `SayCheck` take an optional `label`, drawn above the picture. Other callers pass nothing
  and do not change.
- `MomentPlayer` passes a small `PracticeLabel` in the `warm` phase only. It already has the line's scene
  (`item.moment.title`), the position and the scene to come.
- Colours come from `C`. No new state, no stats change.

**Considered instead: an opening card** ("Practice first: 2 lines you know", then Start). It is a louder
introduction, but adds a tap to almost every scene, and the bath picture that follows is still unlabelled.

## Implementation tasks

- [x] Add `label` to `LessonFrame` and `SayCheck`
- [x] Add `PracticeLabel` and pass it from `MomentPlayer`
- [x] Rename the Home card and the step in problem reports
- [x] Rename the end-of-scene button
- [x] Fix `scripts/screens.mjs`, which had not found Home since the bottom tabs were added
- [x] Check with one line due, two lines due, and a line from the same scene, at 375 × 620 and 390 × 760
- [x] Check the longest scene titles still fit
- [x] Compare all other screens with `scripts/screens.mjs`: only Home should change
- [x] Update `CONTEXT.md` and `docs/app-map.md` if a term or section changes

## Open questions

None left. Tom chose the band, "Practice" and "Repeat a lesson" (2026-12-30).

## Acceptance criteria

- [x] Opening Hide and seek with bath lines due says it is practice, before anything is tapped
- [x] Opening a scene with nothing due looks the same as today
- [x] `npm run build` passes
