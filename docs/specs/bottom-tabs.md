# Spec: Bottom tabs

> **Status:** Done
> **Branch:** `claude/magical-fermi-bskgow`

## Goal

Split today's long Home screen into three tabs along the bottom, so the daily things to do are on
one short page and the Path has a page of its own.

## Background

Home stacks up to four cards on top of the whole Path. The cards have no consistent names, and the
Path starts a long way down.

## Requirements

### Must have
- [x] A tab bar fixed to the bottom with three tabs: **Home**, **Lessons** and a secret third tab
- [x] **Home** holds the greeting and the cards, in today's order, each with its name on it:

| Card | Today | Shows |
|------|-------|-------|
| Daily practice | "First, a few old friends" | Words and lines due for review, with Practise |
| Next lesson | No name | The next unfinished Step, with Start |
| Practice lesson | "Good for this morning" | A Scene already played that suits the time of day |
| Progress | "Your Hungarian" | Days this week and items due; opens the progress page |

- [x] Daily practice is always on Home. Today it is hidden until 8 items are due. With nothing due it says so and has no button
- [x] The progress page is also titled Progress
- [x] The "Last time you picked… I said it / Not yet" question stays at the top of Home when there is one to answer
- [x] **Lessons** is the Path exactly as it is today, with the "Old word practice" link at the end
- [x] The third tab is greyed out and cannot be opened, until its content is built
- [x] The settings cog is at the top right of every tab that opens: a flat, one-colour silver shape with no shadow, gradient or emoji
- [x] Settings, Progress and lessons go back to the tab they were opened from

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

- [x] `CogIcon`, `C.silver`, `TabTop` and `TabBar`
- [x] Split `HomeScreen` and name the four cards
- [x] Greyed-out secret tab
- [x] Return to the tab a screen was opened from
- [x] Check in a phone-sized browser: new user, part-way user, and everything done
- [x] Update `docs/app-map.md`, `docs/architecture.md` and `CONTEXT.md` (the Path moves from Home to Lessons)

## Open questions

None left. Tom named the third card "Practice lesson" and asked for a greyed-out placeholder (2026-12-29). The card was renamed "Repeat a lesson" on 2026-12-30: see [warm-up-label](warm-up-label.md).

## Idea for the secret tab

Tom's idea, to be specced on its own. A quick translator for the moment you need a phrase with the children. Every
phrase you look up is saved, and comes back in Daily practice. It is how Tom has learnt many phrases already, by
looking one up and saying it seconds later.

To settle in that spec: translation needs a connection and an outside service, while the app is offline with no server
and no accounts. Also what audio a saved phrase gets, and how a wrong translation is caught before it is practised.

## Acceptance criteria

- [x] Home and Lessons are one tap away, and the cog opens Settings from each
- [x] Home shows no Path, and Lessons shows none of the cards
- [x] Closing a lesson started from Lessons returns to Lessons, and from Home returns to Home
- [x] The tab bar never covers the last item on a page
- [x] Saved progress is unchanged, and `npm run build` passes
