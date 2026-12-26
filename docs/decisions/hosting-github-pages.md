# Decision: Stay on GitHub Pages at tomrook.co.uk/MagyarOtthon

> **Date:** 2026-12-26
> **Status:** Accepted

## Context

The app is static files: a React bundle, pictures, audio and a service worker. It has no server
and no accounts. The "Say it tonight" review asked whether the hosting holds the app back.

The findings were about the lesson, not the host. The real faults are ours to fix: the app does
not open offline, the font loads from Google, and the address is split between two hosts. The
address matters because saved progress and home-screen icons belong to one origin.

## Decision

- Keep GitHub Pages. Merging to `main` builds and publishes it (`.github/workflows/deploy.yml`).
- `https://tomrook.co.uk/MagyarOtthon` is the permanent address. The old
  `tomrook12.github.io/MagyarOtthon` address redirects to it.
- Fix offline and font loading inside the app: a hand-written `sw.js` and a bundled Nunito.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Move to a hosted platform with a server | No need yet: the app has no server-side features to run |
| Stay on the GitHub address only | Splits progress and home-screen icons across two addresses |
| Build a native app | Heavier to ship and update; the PWA already installs on the phone |

## Revisit when

- Progress must be shared between two phones. This needs a server or a sync service.
- Spoken answers must be scored. This needs a speech service, probably off the device.
- Private family recordings are wanted. This repo and site are public, so recordings would need
  a private store first.

The first step in any of these would be a small backend. The app itself would not move.

## Consequences

- Deploys stay free and automatic, and the URL does not change.
- Anything private (recordings, names of children) must never be committed to this public repo.
- The site stays public. Anyone with the link can open the app.
