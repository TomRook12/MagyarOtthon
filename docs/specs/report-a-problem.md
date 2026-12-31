# Spec: Report a Problem

> **Status:** Done, then replaced on 2026-12-31: reports go to the database with **Send** (`accounts-and-sync.md`), and the two links below are gone
> **Branch:** `claude/adoring-einstein-a53dy9`

## Goal

When Tom meets a bug, a wrong translation or something to change, he can write it down inside
the app and have it arrive in Claude Code, or in GitHub Issues for later, with the details
needed to act on it already attached.

## Background

The app had a `FeedbackModal` until the rewrite (`41436ab`, ADR 0004). It worked: issues such
as #41, #42, #56 and #57 came from it. It created issues through the GitHub API using
`VITE_GITHUB_TOKEN`. Vite copies `VITE_*` values into the public bundle, so anyone could read
that token. This spec brings the feature back without any secret in the app.

Both routes below are ordinary links. The app sends nothing itself: a page opens with the
report filled in, and Tom sends it from there, signed in as himself.

| Button | Opens | For |
|---|---|---|
| **Work on it now** | `https://claude.ai/code?prompt=…&repositories=TomRook12/MagyarOtthon` | Something to fix today. Private to Tom |
| **Save for later** | `https://github.com/TomRook12/MagyarOtthon/issues/new?title=…&body=…&labels=…` | Something to collect. Picked up by saying "work through issues" (`issue-manager` skill). **Public**, because the repo is |

The Claude link parameters are documented under "Pre-fill sessions" at
<https://code.claude.com/docs/en/web-quickstart>.

## Requirements

### Must have
- [x] A Report button, at least 44 × 44 px, in the lesson top bar (`LessonFrame`), Word practice
      lessons, and as a card in Settings.
- [x] Three kinds: **Something's broken** (`bug`), **Wrong Hungarian** (`wrong-translation`),
      **Idea** (`suggestion`). All three labels already exist.
- [x] One text box. Both send buttons are disabled while it is empty.
- [x] Details added automatically and shown before sending: the scene, step and line on screen
      (or the Word practice lesson id and title), build SHA and date, and phone and browser.
- [x] Opening and closing the report does not lose the place in a lesson, and stops any audio.
- [x] The text is kept on the phone until Tom taps Clear, so a report written offline, or not
      submitted on the other page, is not lost.
- [x] "Save for later" says the issue is public.
- [x] No token or key in the bundle; no new dependency.

### Nice to have
- [x] A Copy button, for when a link does not open or someone else wants to send Tom a report.

### Out of scope
- Screenshots. They can be added by hand on either page.
- Sending without leaving the app. That needs a server to hold a secret.
- Starting work automatically when an issue is opened. Claude Code can do this with a GitHub
  trigger, but the repo is public, so a stranger's issue could start a session, and the docs
  describe no author filter for issues.

## Design

- A `ReportSheet` component: a full-height `<dialog>` over the current screen, so the lesson stays mounted
  underneath. Opened by state in `App()`.
- `reportContext()` is a pure function that turns the current place into plain lines. The player
  adds the scene and step; each step passes its line to `LessonFrame` as `at`.
- `reportLinks({kind,text,context})` is a pure function returning the two URLs, each value
  passed through `encodeURIComponent`. Text is capped at 1,000 characters to keep links short.
- The draft is `stats.report`, saved through `useStats` as `docs/conventions.md` requires. It needs
  no `STORAGE_KEY` bump. It keeps the place it was written about, wherever it is sent from.
- The Claude prompt holds the report, the details, and a request to follow `CLAUDE.md`.
- `micDevice()` already works out phone and browser, but its section is temporary. It moves to
  UTILITIES as `deviceInfo()`, so deleting the microphone test does not break reports.

## Implementation tasks

- [x] Move `micDevice()` to UTILITIES, as `deviceInfo()`
- [x] Add `reportContext()` and `reportLinks()`
- [x] Add `ReportSheet` and the saved draft
- [x] Add the three entry points
- [x] Drive it in headless Chromium: each entry point, decoded links, accents, offline draft
- [x] Update `issue-manager`: it describes the old lesson schema and phases, not Moments
- [x] Update `docs/app-map.md`, `CONTEXT.md` and the feedback row in ADR 0004

## Open questions

- On Tom's phone, do the links open from the installed app, and does the Claude app or the
  browser take them? Not known until tried; Copy is the fallback. *Tom, first use*

## Acceptance criteria

- [ ] On Tom's phone: from the middle of a scene, a report reaches a pre-filled Claude Code session naming the
      right scene, step and line, and closing the sheet returns to the same step.
- [ ] On Tom's phone: the same report opens a pre-filled GitHub issue with the right label.
- [x] Text written offline is still there after closing and reopening the app.
- [x] The built bundle contains no token.

The links' contents, the return to the same step and the offline draft were checked in headless
Chromium against the production build on 2026-12-26. The two real pages were not opened: that
needs Tom's sign-in, so those two criteria stay open until his first use.
