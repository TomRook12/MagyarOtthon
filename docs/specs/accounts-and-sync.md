# Spec: Accounts, Synced Progress and Feedback

> **Status:** In Progress. Approved by Tom, 2026-12-30
> **Decision:** [accounts-on-supabase](../decisions/accounts-on-supabase.md)
> **Branch:** `claude/laughing-wozniak-ciubg3`
> **Step:** 1 of 3 on the route to a small paid product. Step 2 moves the app to its own domain on Vercel. Step 3 adds payments.

## Goal

People who choose to sign in get their progress backed up and carried between phones, and Tom can see whether they come
back, where they stop and what they report. Without signing in, the app works exactly as it does today.

## Background

The app has no server. Progress sits in one object in the phone's `localStorage`, under `magyar-otthon-stats-v3`, so it is
lost if the phone is lost or the site data is cleared. A few people can be shown the app as it is. Beyond that, Tom wants
to capture information, on a setup that is small, can grow, and is easy to reach from today's app.

This comes before the new domain on purpose. Progress belongs to the web address, so once it is synced, moving means
signing in at the new address. Nobody has to carry a file across.

This spec needs a server and one new dependency. `CLAUDE.md` rules out the first and asks for a discussion of the second,
so approving this spec means approving both, and a decision record is the first task.

## Requirements

### Must have

**Signing in**
- [x] Settings has an **Account** card. Signing in is optional, and no lesson ever asks for it.
- [ ] Sign in with an email address and a six-digit code. No passwords.
- [x] The person stays signed in on that phone until they sign out.
- [x] Before the code is sent, the screen says what is stored and why, links to the privacy notice, and asks the person to
      confirm they are 18 or over.

**Progress**
- [x] The phone's copy stays the main copy. Lessons never wait for the network, and work in aeroplane mode as now.
- [x] First sign-in uploads the progress already on the phone. Nothing is reset.
- [x] Signing in on a second phone brings the progress down.
- [x] Two phones used offline and then reconnected lose no practised day, Ending or finished Step.
- [x] If the phone holds progress from a different account, the app asks before joining the two.
- [x] Settings shows when progress was last backed up, or that it is waiting.
- [x] If the server is down or paused, the app behaves as if offline.

**Usage**
- [x] "Share how I use the app" is a separate choice, off until the person turns it on, and can be changed in Settings.
- [x] When on, the app records Steps started, finished and left early. Nothing is recorded for anyone signed out.

**Feedback**
- [x] When signed in, the Report screen has a **Send** button that sends the report without leaving the app.
- [x] A report written offline can be sent later, and is never sent twice.
- [x] Tom's Claude Code and GitHub buttons show only for Tom. Signed-out people keep Copy.

**Privacy**
- [x] A person can read or change only their own data, enforced by the database and covered by a test.
- [x] **Delete my account** in Settings removes the account, progress, usage and reports from the live database.
- [x] A plain privacy notice is in the app and can be read without signing in.
- [x] Voice recordings, children's names and unsent reports never leave the phone.

### Nice to have
- [x] One quiet card on Home, after the third finished Step, offering to back up progress. Dismissed once, gone for good.

### Out of scope
- Payments, locked lessons and private lesson content (step 3).
- The new domain, Vercel and making the repo private (step 2).
- Two people sharing one course, or family accounts.
- Signing in with Google or Apple, reminders and marketing email.
- An admin screen. Tom reads the results in Supabase.

## Design

### Shape

```
Phone (works alone)                     Supabase (London)
useStats() -> localStorage  <- sync ->  progress   one row per person
usage queue                 -> send ->  events
Report screen               -> send ->  feedback
Settings > Account          <- code ->  sign-in
```

The app talks to Supabase straight from the browser, so there is no server of our own to run. The key in the app is
Supabase's **publishable** key, which is meant to be public. Row-level security in the database is what protects the data.
The secret key never goes in the repo or the app.

### Data

| Table | Columns | The signed-in person may |
|---|---|---|
| `progress` | `user_id` (key), `data` jsonb, `version`, `updated_at` | read, add and change their own row |
| `events` | `id` (made on the phone), `user_id`, `name`, `step_id`, `build`, `happened_at`, `received_at` | add their own |
| `feedback` | `id` (made on the phone), `user_id`, `kind`, `text`, `context`, `created_at` | add their own |

- Every table has row-level security on, and every `user_id` is removed along with the account.
- `progress.data` is today's `stats` object without `report`. One record per person keeps the move simple: new lessons and
  new fields need no database change.
- Checks in the database limit the size of `data`, the length of `text`, and `name` and `kind` to known values.
- Making `id` on the phone means a retry cannot create a second copy.
- Table changes are files in `supabase/migrations/`, so the database can be rebuilt from the repo.

### Syncing

`stats.sync` holds whose progress this is, the last `version` seen, and a copy of the progress both sides last agreed on.
It sits inside the saved progress, not under its own key, so a crash or a second open tab cannot leave the two out of
step. It never leaves the phone. `STORAGE_KEY` does not change.

`settings` and `lastActiveLessonId` are backed up, but a difference in them does not start a sync. Otherwise two phones
with different settings would overwrite each other for ever.

Sync runs when the app opens, when the phone comes back online, shortly after progress changes, and when the app is hidden.

1. Upload only if the server's `version` is still the last one seen. This is the everyday case, and is an exact copy.
2. If the server has moved on and this phone has changes too, merge, then upload the result.
3. If only the server has moved on, take its copy.

The merge is applied to the live `stats`, so an answer given during a sync is kept. A record that only one phone has
changed since the last agreed copy is taken from that phone. Without this, an old copy of a word would pull back a word
learned on the other phone. Where both changed it, or on a first sign-in, these rules apply:

| Part | Rule |
|---|---|
| `days`, `endings` | Keep everything from both |
| `runs`, `best`, `attempts`, `right`, `wrong`, `said` | The higher number |
| `last`, `lastSeen`, `lastCorrect`, `sentences` | The later date |
| `complete` | The earlier date |
| `passed`, `grammarSeen` | True if either is true |
| `words` and `lines` (`box`, `due`) | Take both from the record with the **earlier** due date, so a word is practised too soon, never forgotten. One never scheduled (`box` 0) gives way |
| `tonight` | The later `at` |
| `settings`, `lastActiveLessonId`, `report` | This phone's |
| Anything the app does not recognise | Kept, so an older version of the app cannot delete a newer one's data |

Two phones that each finish the same Step offline count as one run, not two. That is accepted.

Data from the server goes through the same checks as `loadStats()`, which move into one shared function.

**Different account on the same phone.** Signing out leaves progress on the phone. If someone else then signs in, the app
asks: **Use my account's progress** or **Add this phone's progress to my account**. The first replaces what is on the
phone, so it warns if that was not backed up.

### Usage

Three events: `step_started`, `step_finished`, `step_left`, each with the Step's id. They are queued on the phone, sent
in batches, and capped so that a long offline spell cannot fill storage. Turning sharing off clears the queue.

The choice is kept with the sign-in on each phone, so it is never passed to someone else who signs in there. Leaving a
lesson with ✕ or Back records `step_left`. Closing the app part way records only the start, so the query counts starts
without a finish.

Usage and sent reports share one queue, `stats.sync.outbox` (`src/account/outbox.mjs`). If a different person signs in on
the phone, anything still queued is dropped, so nothing is sent under the wrong name.

Tom is recognised by `VITE_OWNER_ID`, a user id in the build. An ordinary build has no accounts, so it cannot tell who is
using it, and shows Tom's buttons to everyone, as before.

Days practised, Steps finished and words known are already in `progress`. The privacy notice must say that Tom looks at
those too, as well as keeping the backup.

These questions become saved queries in `supabase/queries/`:

- How many people signed up, and how many practised in the last 7 days?
- Of people who joined four weeks ago, how many practised this week?
- Which Step is the last one people finish? Which do they leave most often?

People who never sign in are not counted, so these numbers describe keen users, not everyone.

### Code

| Where | What |
|---|---|
| `src/account/merge.mjs` | Merge rules as pure functions, so `node` can test them |
| `src/account/outbox.mjs` | The queue of reports and usage waiting to be sent, also pure |
| `src/account/client.mjs` | Sign-in, sync, usage and feedback calls. Loaded only when needed |
| `src/App.jsx` | Account card, sign-in screen, privacy notice, Send button, hooks into `useStats()` and Step players |
| `supabase/` | Migrations, the account deletion function and queries |

**Turning it on.** Accounts show only in a build that names a Supabase project. `npm run build -- --mode accounts-test`
uses the test project (`.env.accounts-test`). `npm run build`, which is what merging to `main` deploys, uses the
live project (`.env.production`). A build with neither shows no Account card and leaves the library out.

**Size, measured 2026-12-30.** The library is a separate file of 62 kB compressed, only in builds with accounts. The
app's own file grows by about 2 kB. The service worker keeps the library with the rest of the app on the first visit.

**The dependency:** `@supabase/supabase-js`. The alternative is plain `fetch` calls, which avoids a dependency but means
writing our own session renewal, where a mistake signs people out or loses a sync. Recommended: take the dependency, load
it separately, and measure what it adds to the first download.

**Deleting an account** needs the secret key, so it runs in one small Supabase Edge Function, which checks who is asking
and deletes only them (`supabase/functions/delete-account/`). Another phone still signed in to that account is asked to
sign in again. Progress on the phone stays until site data is cleared, and the screen says so.

**Deleting old data.** `private.tidy_up()` runs every night in the database. It deletes usage after 12 months and accounts
unused for 24. Signing in, opening the app while signed in, or backing up all count as use. If these limits change, change
the notice (`PRIVACY` in `App.jsx`) as well.

The service worker needs no change: it already ignores requests to other addresses.

### Supabase setup

- **Two projects:** one for testing, one live. The free plan allows two active projects.
- **Codes, not links.** A link opens in Safari, which does not share storage with an installed iPhone app. The code must be
  in **both** the "Magic link or OTP" and "Confirm sign up" templates, or new people get a link.
- **An email service is required, even for testing.** Free projects cannot change their email templates without one
  ([docs](https://supabase.com/docs/guides/auth/auth-email-templates)), and Supabase's own sender only reaches members of
  the project's team ([docs](https://supabase.com/docs/guides/auth/auth-smtp)). A service such as Resend can send from `tomrook.co.uk`
  once its DNS records are added.
- **Abuse:** keep the limits on codes per hour. Add a CAPTCHA before sharing the link publicly.
- **Pausing:** the free plan [pauses a project](https://supabase.com/kb/faqs/platform/free-project-pausing) after a week of
  low use. Progress is safe on the phone, but sign-in and sync stop until it is restarted. Move to the paid plan once
  people outside the family rely on it.

### Known risks

- **Shared address.** Until step 2, every project on `tomrook.co.uk` can read this app's sign-in. That is acceptable only
  while they are all Tom's own, with no code from others that he does not trust.
- **Tom becomes responsible for other people's data.** Check whether to register with the ICO before anyone outside the
  family signs in, and have the notice read by someone qualified before charging.

## Implementation tasks

**Part 1: agree and set up**
- [x] Write the decision record for a server, accounts, the dependency and `src/account/`; on approval, update `CLAUDE.md`
- [x] Create the two Supabase projects (approved by Tom, 2026-12-30; see `supabase/README.md`)
- [x] Tom: connect an email service (Resend) to the test project, then put the code in its two email templates. The free plan locks them until then
- [x] Tom: add the DNS records for sending from `tomrook.co.uk`, before anyone else signs in
- [x] Tables, checks and row-level security, with a test that one person cannot reach another's data

**Part 2: progress**
- [x] Merge rules, with tests for each row of the table and for merging twice
- [x] Sign-in screen and Account card, including the different-account question
- [x] Sync, with its "last backed up" line

**Part 3: feedback and usage**
- [x] Send on the Report screen; Tom's own buttons only for Tom
- [x] The sharing choice, the three events and the saved queries

**Part 4: privacy**
- [x] Privacy notice
- [x] Delete my account, and a nightly job that deletes what the notice says is not kept
- [x] Set up `privacy@tomrook.co.uk`, and put a full name in the notice
- [ ] Tom: before anyone outside the family signs in, check the data terms with Supabase, Resend and Vercel

**Part 5: try it**
- [ ] Test on one iPhone and one Android phone, installed, against the test project
- [x] Set up the live project and point the live build at it. Merging to `main` turns it on
- [ ] Tom: email settings on the live project (SMTP, templates, site address, six-digit codes)
- [ ] Tom's family uses it for a week on the live project before anyone else signs in
- [ ] Update `docs/architecture.md` and `docs/app-map.md`

Parts 2 and 3 can ship separately. Nobody outside the family signs in until part 4 is done.

## Open questions

- ~~Is the email address the only personal detail needed?~~ Yes. No first name either: a greeting is not worth another detail to protect. *Tom, 2026-12-30*
- ~~How long are usage records and unused accounts kept?~~ 12 months, and 24 months. *Tom, 2026-12-30*
- ~~Which address do privacy questions go to?~~ `privacy@tomrook.co.uk`, which receives email through Resend. *Tom, 2026-12-30*
- ~~Should two parents share one account for now?~~ They can: it is one account on two phones, with one set of progress. *Tom, 2026-12-30*

## Acceptance criteria

- [x] Signed out, the app makes no request to Supabase, and every lesson works as before.
- [x] A phone with existing progress signs in, and its Progress screen is unchanged.
- [x] A second phone signs in and shows the same Progress screen.
- [ ] Both phones finish different Steps in aeroplane mode, then reconnect. Both show both Steps and all days.
- [ ] Sign-in works inside the installed app on iPhone and Android, for a new and a returning address.
- [ ] With the Supabase project stopped, the app opens and a lesson can be finished and saved.
- [x] Signed in as one person, reading, changing or adding another's rows fails for all three tables.
- [x] With sharing off, no usage rows appear. With it on, one finished Step gives one start and one finish.
- [x] A report sent twice after a lost connection appears once.
- [x] After Delete my account, no row for that person is left in any table, and the address can sign up afresh.
- [x] No secret key is in the repo or the built files.
- [x] `npm run build` passes, and the added download size is written in this spec.
