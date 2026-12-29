# Spec: Bottom tabs

> **Status:** Draft
> **Branch:** `claude/magical-fermi-bskgow`

## Goal

Split today's long Home screen into three tabs along the bottom, so the daily things to do are on
one short page and the Path has a page of its own.

## Background

Home stacks up to four cards on top of the whole Path. The cards have no consistent names, and the
Path starts a long way down.

## Requirements

### Must have
- [ ] A tab bar fixed to the bottom with three tabs: **Home**, **Lessons** and a secret third tab
- [ ] **Home** holds the greeting and the cards, in today's order, each with its name on it:

| Card | Today | Shows |
|------|-------|-------|
| Daily practice | "First, a few old friends" | Words and lines due for review, with Practise |
| Next lesson | No name | The next unfinished Step, with Start |
| Play again (name to confirm) | "Good for this morning" | A Scene already played that suits the time of day |
| Progress | "Your Hungarian" | Days this week and items due; opens the progress page |

- [ ] Daily practice is always on Home. Today it is hidden until 8 items are due. With nothing due it says so and has no button
- [ ] The progress page is also titled Progress
- [ ] The "Last time you picked… I said it / Not yet" question stays at the top of Home when there is one to answer
- [ ] **Lessons** is the Path exactly as it is today, with the "Old word practice" link at the end
- [ ] The third tab says only that it is a secret, until its content is decided
- [ ] The settings cog is at the top right of all three tabs: a flat, one-colour silver shape with no shadow, gradient or emoji
- [ ] Settings, Progress and lessons go back to the tab they were opened from

### Out of scope
- What the secret tab finally does (its own spec)
- Any change to lessons, the review schedule or saved progress

## Design

- `HomeScreen` is split: the cards stay in it, and the Path moves to a new `LessonsScreen`. Both stay in `App.jsx`.
- New small components: `TabBar`, `TabTop` (title and cog, shared by the tabs) and `CogIcon` (inline SVG).
- `App` keeps the current `tab` in `useState`. It is not saved: the app opens on Home.
- The tab bar shows only on the three tabs. Lessons, practice, Settings and Progress hide it, because their buttons sit at the bottom.
- New colour `C.silver`, `#82868B`. A paler silver would fall below 3:1 contrast on the cream background and be hard to see.
- Each tab is at least 44 px high, has an icon and a label, and marks the current one with `aria-current`.

## Implementation tasks

- [ ] `CogIcon`, `C.silver`, `TabTop` and `TabBar`
- [ ] Split `HomeScreen` and name the four cards
- [ ] Secret tab
- [ ] Return to the tab a screen was opened from
- [ ] Check in a phone-sized browser: new user, part-way user, and everything done
- [ ] Update `docs/app-map.md`, `docs/architecture.md` and `CONTEXT.md` (the Path moves from Home to Lessons)

## Open questions

- Name of the third card. It is not the previous lesson. Proposed: "Play again" — *Tom*
- What the secret tab is for. Proposed until decided: a "?" tab labelled "Titok" (Hungarian for "secret") — *Tom*

## Acceptance criteria

- [ ] All three tabs are reachable with one tap, and the cog opens Settings from each
- [ ] Home shows no Path, and Lessons shows none of the cards
- [ ] Closing a lesson started from Lessons returns to Lessons, and from Home returns to Home
- [ ] The tab bar never covers the last item on a page
- [ ] Saved progress is unchanged, and `npm run build` passes
