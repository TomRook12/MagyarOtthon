# Spec: Scene completion and progress tracking

> **Status:** In Progress (go-ahead to build on the branch, 2026-12-26; publishing needs a separate yes)
> **Branch:** `claude/determined-franklin-ho3se2`

## Goal

Give the adult learning with this app a clear finish to each scene and an honest view of what they
have learned, so there is a reason to come back.

## Background

Asked for on 2026-12-26: "lesson completion, tracking", with endings to collect, for an app "aimed at
adults". Mock-ups were agreed the same day:
[Magyar Otthon progress tracking](https://claude.ai/artifact/Difaog5TLkYErMh8MuX4Nu) (private).

Today "That's my line" goes straight back to Home, with no sign that the scene was finished. Home does
not show which scenes were played. The eight scenes hold 16 endings, but a run shows only one and
nothing says there are others.

## Requirements

### Must have
- [x] A **Scene finished** screen after Tonight
- [x] Each scene on Home shows its endings found and the level of each of its four lines
- [x] A **Your Hungarian** page with lines, days, endings and lines said at home
- [x] Endings and days practised are saved
- [x] A scene is **complete** when all four lines have reached Known and every ending is found
- [x] Complete is permanent. Forgetting a line later lowers that line, never the scene
- [x] Lines due today can be practised without starting a scene
- [x] Progress already saved on the phone is kept, and counts from the first day

### Nice to have
- [ ] An album: tap a found ending to see its picture and text again

### Out of scope
- Streaks that reset, points, daily goals, reminders, badges
- Percentages, pass marks, locked scenes
- Competing or separate progress for a second person, sync between devices
- New endings, pictures or voice clips
- Word practice, and anything that depends on the app listening to the learner

## Design

### Line levels

Levels are a reading of the box each line already has (ADR 0009). The schedule does not change.

| Level | Box | Soonest |
|---|---|---|
| New | none, or 0 | |
| Learning | 1, 2 | first day |
| Sticking | 3, 4 | day 4 |
| Known | 5 | day 27 |

"Nearly" sends a line back to box 1, as now, so a Known line can become Learning again. The learner
marks themselves, so levels are only as honest as "Got it".

### Endings

An ending is a Twist reply with `end: true`. Its id is `<child line>.<reply line>`, for example
`where.duck`. It is saved the moment it is reached, so closing the app afterwards does not lose it.

| Scene | Endings |
|---|---|
| `out-door`, `park-home` | 3 each |
| `bath-in`, `dinner`, `hide-seek`, `bed-in` | 2 each |
| `dress-up`, `homework` | 1 each |

Endings not yet found show as "?". The app gives no hint how to reach them.

### Screens

**Scene finished** (after "That's my line")
- The picture and text of the ending just reached, and "New ending" the first time
- Endings found in this scene, such as "2 of 3 found"
- The four lines with their levels. A line that moved up is marked; a "Nearly" says "Back tomorrow"
- Times played, and days practised this week
- **Done**, and **Repeat** (first called "Play again") when endings are still missing
- The time a scene becomes complete, the heading is "Scene complete" instead

**Home**
- The Tonight question and suggested scene stay at the top, unchanged
- Below: "5 of 8 scenes played", which opens Your Hungarian
- Each tile shows endings found, four blocks coloured by level, and "Complete" when it is.
  "Not played yet" if it was never finished. The "said at home" mark stays
- The count under the grid moves to Your Hungarian

**Your Hungarian**
- Lines started out of 32, and how many are at each level
- Days practised this week, Monday to Sunday, and days in total. The total never goes down
- Endings found out of 16, scenes complete out of 8, and times a line was said at home
- "Closest to complete": the unfinished scene, among those played, with the fewest lines and endings
  left to go. It names what is left. Hidden until a scene has been played
- **Practise N lines due today**, hidden when nothing is due

**Practising due lines** uses the warm-up screen (`SayCheck`) for up to eight lines, oldest first,
then returns to Your Hungarian. The two-line warm-up before a scene stays.

Level is never shown by colour alone: every set of blocks has a text label for screen readers, and
levels are named wherever there is room. The finished screen must fit 375 x 620 without scrolling.

### Data

Added inside the existing stats object. `STORAGE_KEY` does not change: `loadStats()` merges new keys
over the defaults.

```js
{
  days: ["2026-12-26"],            // new: local dates practised, no repeats
  moments: {
    "bath-in": {
      runs: 3, last: "2026-12-26", tonight: { /* as now */ },
      endings: ["where.duck"],     // new
      complete: "2027-01-28",      // new: date it became complete, never removed
    },
  },
}
```

- A day counts when a scene is finished or a set of due lines is practised to the end.
- `finishMoment` must keep `endings` and `complete`. Today it replaces the whole scene record.
- An ending can be saved before a scene has ever been finished, so "played" means `runs > 0`, not
  that a record exists.
- Completion is checked in the stats update itself, after each line marked and each ending saved. A
  warm-up or due line can therefore complete a different scene from the one being played.
- Scenes played, levels and lines said at home show from day one. Days and endings start empty,
  because neither was saved before.

### Earlier decisions this changes

- **ADR 0004** and the "v1 Scope" section of `CONTEXT.md` cut the stats view. This brings back a
  small one, for scenes only. Streaks, points and daily goals stay cut.
- Both scene specs ruled out streaks, points and percentages. That still holds.

## Implementation tasks

- [x] ADR 0010: completion and tracking, amending ADR 0004
- [x] Helpers: line level, endings of a scene, completion, days this week, closest to complete
- [x] `useStats`: `days`, `recordEnding`, `finishMoment` that keeps the other fields, completion check
- [x] Validator rule M19: ending ids are unique within a scene and every ending can be reached
- [x] Save the ending in the Twist, and add the Scene finished screen
- [x] Home tiles and the link to Your Hungarian
- [x] Your Hungarian page and practising due lines
- [x] Update `docs/app-map.md`, `docs/architecture.md` and `CONTEXT.md` (Level, Ending, Complete)
- [x] Test by someone who did not build it, against the criteria below
- [x] Changes from [learning-path](learning-path.md) win where the two differ (Home, due practice, day count)
- [x] Ask before merging to `main`, which publishes the app

## Changes made while building

- The finish screen puts a small picture beside the text, so all four lines fit at 375 x 620. "Times
  played" and "days this week" were left off it for the same reason.
- A line marked "Nearly" says "Needs another go". "Back tomorrow" was true of every new line.
- Practice is offered at the top of Your Hungarian, and Home shows how many are due.
- Buttons ignore taps for 400 ms after a finish or word screen appears. A double tap used to skip it.

## Open questions

- Release date. *Recommended: build now, publish after the scenes have had a week of use, from
  2 January 2027, so it is clear which change helped. Owner: Tom.*

## Acceptance criteria

- [x] Finishing any of the eight scenes shows the right ending, levels and counts
- [x] Every one of the 16 endings can be found and is counted once, however often it is replayed
- [x] With the date moved forward, a line reaches Known on day 27 and not before
- [x] A scene becomes complete only with four Known lines and all endings, and stays complete after a
      later "Nearly"
- [x] Closing the app after an ending but before Tonight keeps the ending and adds no run or day
- [x] Two scenes on one day count as one day; the week starts on Monday; dates are local
- [x] Progress saved by the live version loads with nothing lost
- [x] Every new screen works offline and at 375 x 620 and 390 x 760, with 44 px targets, 4.5:1 text
      contrast and no console errors
- [x] `npm run validate:curriculum` and `npm run build` pass, and no dependency is added
