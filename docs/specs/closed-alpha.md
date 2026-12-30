# Spec: Closed Alpha

> **Status:** Draft. Parked 2026-12-30: no families are lined up, so accounts come first. See [accounts-and-sync](accounts-and-sync.md).
> **Branch:** `claude/laughing-wozniak-ciubg3`
> **Decision:** [Open the app to invited families](../decisions/invite-only-alpha-and-paid-route.md) (superseded)

## Goal

Let 5 to 10 invited families use the app for 4 to 6 weeks, to learn whether it works for people other than Tom's
family and whether any would pay for it.

## Background

The app is public, sits on a shared address, and keeps progress only on the phone. Its Report screen sends to Tom's
Claude Code or to GitHub Issues, and testers can use neither. No fluent speaker has checked the Hungarian.
The decision record explains why this alpha has no accounts or payments.

## Requirements

### Must have

**Access**
- [ ] The app is on its own domain, and only invited email addresses can download it.
- [ ] Tom can add or remove a tester without a code change.
- [ ] The app installs, opens in aeroplane mode and updates while the allowlist is on, on iPhone and Android.
- [ ] If a tester's sign-in runs out, the installed app still opens and tells them how to sign in again.

**Progress**
- [ ] Settings has **Save a copy** and **Restore a copy**.
- [ ] Restoring shows what the copy holds and asks before it replaces anything. A bad file changes nothing.
- [ ] Tom's family moves to the new address without losing progress.

**Reports**
- [ ] A tester can send a report by email, with the same details added as now, from an address made for the app.
- [ ] Tom keeps his Claude Code and GitHub buttons. Testers do not see them.

**Trust**
- [ ] A fluent speaker has checked everything testers can open, and the errors found are fixed.
- [ ] A short privacy notice is in Settings and in the invitation.
- [ ] A first-run screen says this is a trial, how to install it, that progress is only on this phone, and how to report.

### Nice to have
- [ ] A reminder to save a copy after two weeks without one.
- [ ] A weekly summary (days practised, Steps finished) that the tester can choose to add to an email.

### Out of scope
- Accounts, sync between phones, payments and locked lessons.
- Automatic usage tracking. The weekly questions do this job.
- App Store and Google Play versions.
- Replacing the voices. This must happen before charging, not before a free alpha.

## Design

### Host and allowlist

Cloudflare Pages builds `main`; Cloudflare Access sits in front and emails a one-time code to addresses on the list.
A code suits an installed iPhone app better than a link, because a link opens in Safari, which keeps its own sign-in and storage.

Changes in the repo:

| File | Change |
|---|---|
| `vite.config.js` | `base` becomes `/` |
| `public/manifest.json` | `id`, `scope` and `start_url` become `/` |
| `index.html` | The manifest link gets `crossorigin="use-credentials"`; without it the browser asks for the manifest signed out, and Access refuses |
| `scripts/screens.mjs` | `BASE` becomes `/` |
| `.github/workflows/deploy.yml` | Removed once the old address is retired |

**Main risk: the service worker and an expired sign-in.** The app opens from its saved copy, so it never meets the
sign-in page. Fetching an update or a later Stage's sound would then fail silently, and the tester would stay on an old
version. The app should notice this (a small request to its own address comes back as a redirect) and show "Sign in
again to get updates". That button must get past the service worker, which answers every page request from its saved copy.
Set the longest sign-in period Access allows.

Try this on real phones **before** building the rest. If it does not work, stop and choose another gate.

### Save and restore a copy

- The copy is a JSON file: `{app, version, savedAt, stats}`. `stats` is what `useStats()` already keeps.
- **Save** uses the phone's share sheet, or a download where there is none. A Copy text button is the fallback.
- **Restore** takes the file or pasted text and passes it through the same checks as `loadStats()`, so a damaged part is
  dropped. It replaces this phone's progress and does not merge.
- The saved report draft is left out, because it may hold private text.
- No `STORAGE_KEY` change.

### Reports

`reportLinks()` gains an `email` link (`mailto:`) with the same text. It becomes the main button, **Email this report**.
Tom's two buttons show only when `settings.ownerTools` is on, switched by tapping the build stamp five times. This is to
keep the screen simple; it is not security. The note under the GitHub button changes, as the repo will be private.

### Moving house

The order matters. A wrong step here loses the family's progress.

1. Release Save a copy on the **old** address. Each family phone saves a copy.
2. Put the new address live, install it on each phone and restore the copy. Check the counts match.
3. Replace the old app with a small "We've moved" page that can still save a copy of the old progress. It needs its own
   `sw.js`, or installed phones keep opening the saved old app.
4. Move that page to the repo that serves the rest of `tomrook.co.uk`, at the same path, so it outlives this repo's Pages.
5. Only then make this repo private.

Before step 5, remove `magyar-otthon-deploy.zip` (an old build) and check that Claude Code can still reach the repo.

### Privacy notice

It says, in plain words: progress stays on the phone; recordings are scored on the phone and are not kept or sent;
sign-in emails are held by the host; reports go to Tom's inbox; who to ask to have things deleted. The app is for
adults to use, and asks for nothing about children. Reports should leave out children's names.

### Running the alpha

- **Who:** families where one adult speaks little or no Hungarian. At least two should not be friends or relatives, and
  both iPhone and Android should be covered.
- **Weekly, by message:** Which days did you use it? What did you say at home? What annoyed you?
- **Week four:** What would you miss if it stopped? Then name a price and ask if they would pay it.
- **Success** is the gate in the decision record. The result goes in this spec.

## Implementation tasks

**Part 1: prove the gate**
- [ ] Tom: choose and buy the domain; set up the host and a test allowlist; check the current plan limits and terms
- [ ] Build a test copy at `/` and check install, offline, update and expired sign-in on one iPhone and one Android phone

**Part 2: the app**
- [ ] Save a copy and Restore a copy in Settings
- [ ] Email reports, with Tom's buttons behind `ownerTools`
- [ ] "Sign in again" notice
- [ ] First-run screen and privacy notice

**Part 3: move house**
- [ ] Release Save a copy on the old address; Tom saves a copy from each family phone
- [ ] Go live on the new address and restore the family's progress
- [ ] Put up the "We've moved" page, then make the repo private

**Part 4: people**
- [ ] Tom: find a fluent speaker; fix what they find, then run the `hungarian-teacher` skill on the changes
- [ ] Tom: write the invitation, invite two families for one week, fix what breaks, then invite the rest

**Part 5: finish**
- [ ] Update `CLAUDE.md`, `docs/architecture.md`, `docs/app-map.md`, the hosting decision and every skill or agent that names the old address
- [ ] Record the results here and decide whether to go on to charging

## Open questions

- Which domain, and does the app keep the name Magyar Otthon? *Tom, before part 1*
- Do testers get everything built so far, or only Stage 1? *Tom, before part 4.* Suggested: Stage 1 only. It is the
  least for a fluent speaker to check, but may run out before week four. The app would need a way to hide the rest.
- Who is the fluent speaker, and are they paid? *Tom, before part 4*
- Is Word practice shown to testers? It is due to be retired. Suggested: hide it.
- Are the numbers in the gate right? *Tom, before inviting anyone*

## Acceptance criteria

- [ ] An address not on the list cannot open the app, a clip or a lesson file.
- [ ] A new tester gets from invitation to finishing their first Step without help from Tom.
- [ ] On both kinds of phone, a lesson runs in aeroplane mode, and a new version arrives after the next full close.
- [ ] With the sign-in expired, the app opens, says so, and updates after signing in again.
- [ ] A copy saved on one phone and restored on another shows the same Progress screen.
- [ ] Restoring a damaged or unrelated file leaves progress unchanged and says why.
- [ ] A report sent from each kind of phone reaches the app's inbox with the place and build filled in.
- [ ] `npm run build` passes and `package.json` has no new dependency.
