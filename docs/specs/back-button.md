# Spec: The phone's Back button

> **Status:** In Progress
> **Branch:** `claude/friendly-shannon-idq0wt`

## Goal

Going back on the phone (Android's swipe or button) goes back one screen, instead of leaving the app.

## Background

Asked for by Tom on 2026-12-30, starting with lessons and Settings. The app never told the browser that a new screen
had opened, so Back had nowhere to go but out.

## Requirements

### Must have
- [x] Back in any lesson goes to the tab it was started from.
- [x] Back in Settings goes to the tab it was opened from.
- [x] Every other screen follows the same rule, so none of them leaves the app: Progress, the sounds page, Practice,
      Old word practice and Report.
- [x] The arrows and ✕ still work, and leave no extra Back presses behind.
- [x] Back on a tab leaves the app, as before.

### Out of scope
- Going back one question inside a lesson. Back closes the lesson, as ✕ does.
- Moving between the Home and Lessons tabs with Back.
- A web address for each screen.

## Design

`useBackButton` in `App.jsx` keeps one browser history entry per screen away from the tabs. Back uses one up, and the
app goes up a screen. An arrow or ✕ removes the entry it no longer needs. Nothing is saved, and there is no new dependency.

## Implementation tasks

- [x] `useBackButton` and the parent of each screen in `App`
- [x] Try every screen in Chromium
- [x] Update `docs/architecture.md` and `docs/app-map.md`

## Acceptance criteria

- [ ] Tom has tried the swipe on his Android phone, in the installed app
