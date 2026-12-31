# Spec: Minutes and a daily reminder

> **Status:** Draft
> **Branch:** `claude/ecstatic-meitner-dkozln`

## Goal

Help Tom keep up the habit of studying: show how many minutes went into Hungarian each day, and give a
reminder at a time of day he chooses.

## Background

Asked for on 2026-12-31: "One thing that really helps me when studying is the habit of doing it, I want
a way in this app to track my learning habit in minutes as well as schedule a reminder for a set time of day."

Today the app saves which days had a finished lesson (`days`), and Progress shows them as a week of circles.
It saves no time.

## Requirements

### Must have
- [ ] Minutes are counted by themselves while a lesson or practice is on screen. No timer to start
- [ ] Progress shows minutes for each day this week, the week's total and the total so far
- [ ] Home's Progress card shows today's minutes
- [ ] Settings has a **Daily reminder** row: pick a time and get a notification from the app, on or off at any time
- [ ] Minutes work offline and signed out. Signed in, they are backed up with the rest. Existing progress is kept

### Nice to have
- [ ] Totals for the last few weeks, to see the habit over a longer time

### Out of scope
- A daily target in minutes, streaks that reset, points. A missed day shows no minutes and nothing else
- Minutes for days before this is released: they were never saved
- More than one reminder a day, and reminders by email
- Typing in minutes studied away from the app

## Design

### What counts as a minute

| Counts | Does not count |
|---|---|
| Sound and word lessons, scenes, patterns, mixes, chats, stories | Home, Lessons, Progress, Settings, the sounds list |
| Practice | The Report sheet, even over a lesson |
| Word practice: quizzes, Remedial, Band Review | The app in the background, or the phone locked |

Counting pauses after 60 seconds with no tap, no key press and no sound playing, so a phone left on the
table adds a minute at most. Stories count while they play. An unfinished lesson still counts its minutes.

`days` keeps its meaning (something was finished). A day can therefore have minutes and an empty circle.

### Data

One new key in the stats object. `STORAGE_KEY` does not change, as `loadStats()` merges over the defaults.

```js
time: { "2027-01-04": 754 }   // seconds, by local date
```

A `useStudyTime` hook in `App` counts, from `screen`, `reportPlace` and page visibility. `useStats` gets
`addTime(seconds)`. Time is saved every 30 seconds, on leaving the lesson, and when the app is hidden. The
last one must be written at once, because Android may close a hidden app. Damaged values are dropped on load.
Minutes are rounded down for display; under a minute shows as "under 1".

### Screens

```
Progress: the week card             Settings
+-----------------------------+     +-----------------------------+
| 3 days this week            |     | Daily reminder      [ on ]  |
| (M) (T) (W) (T) (F) (S) (S) |     | Skipped if you've already   |
|  12   8       15            |     | practised that day.         |
| 35 minutes this week        |     | Time  [ 19:30 ]             |
| 4 hours 10 minutes in total |     |                             |
| 21 days in total            |     +-----------------------------+
+-----------------------------+
```

### The reminder

A web app cannot raise a notification at a set time by itself, so Supabase sends it. This builds on
`accounts-and-sync` (branch `claude/laughing-wozniak-ciubg3`), and needs that work merged first.

1. In Settings, a signed-in person picks a time and allows notifications. The phone's push address, the time
   and the time zone are saved in a new `reminders` table, one row per phone, under the same access rules as `progress`.
2. Every minute a database job (`pg_cron`, already used for the nightly tidy-up) finds reminders that are due and
   calls a new Edge Function, `send-reminders`, which sends the push message.
3. The service worker shows it. Tapping it opens the app.

- **Skipped when already done:** no reminder if today is in the backed-up `days`. If the phone has not synced
  since, the reminder still comes.
- The time follows the saved time zone, including clock changes. Opening the app updates the time zone.
- Each reminder is sent once a day at most. A push address that has stopped working is deleted.
- Turning it off, signing out or deleting the account removes the row.
- The app writes the push address but the person's other phones never need to read it. The signing key lives in
  Supabase's secrets, never in the repo.
- Signed out, Settings says that reminders need an account. Lessons never do.
- The message says only that it is time for Hungarian. The privacy notice must list the new data, and that the
  message passes through the phone maker's push service (Google or Apple).
- An iPhone needs the app installed on its home screen, with iOS 16.4 or later.

Limits: the phone must be online to receive it, battery saving can delay it, and it stops if Supabase pauses the free project.

A daily Google Calendar event was the first plan. It is dropped now that there is a server: the app could not
change it, remove it or skip a day already practised.

### Minutes on two phones

`time` needs its own rule in `src/account/merge.mjs`. With no rule, one phone's minutes would replace the other's
when both have changed. For each date: add what each phone has added since the last agreed copy. On a first sign-in,
with no agreed copy, take the higher number.

### Earlier decisions this changes

- ADR 0004 and "v1 Scope" in `CONTEXT.md` cut time tracking. `completion-tracking` put reminders out of
  scope, as did `accounts-and-sync`. A new ADR brings back both, at Tom's request.
- Daily goals and streaks that reset stay cut (ADR 0010).
- `docs/handoffs/gamification.md` warns against rewarding time in the app over Hungarian said at home. So
  minutes are shown plainly, with no praise or prize attached.

### Release date

The trial that began on 2026-12-28 asks whether the app is opened on four days **without a reminder**. A reminder
released before it ends (2027-01-04) would spoil the answer. Build now, publish after.

## Implementation tasks

- [ ] ADR 0014: time tracking and a reminder, amending ADR 0004
- [ ] Pure helpers: add seconds to a date, week and overall totals, minutes as text
- [ ] `useStats`: `time` with a check on load, and `addTime`, which saves at once when the app is hidden
- [ ] `useStudyTime`: which screens count, the 60-second pause, sound counted as activity
- [ ] Progress week card and Home's Progress card
- [ ] After accounts are merged: a merge rule for `time`, with tests
- [ ] `reminders` table with access rules, covered by `npm run test:db`
- [ ] `send-reminders` Edge Function, its signing keys and the every-minute job, on the test project first
- [ ] Service worker: show the notification and open the app when tapped
- [ ] Settings: Daily reminder
- [ ] Privacy notice
- [ ] Update `docs/app-map.md`, `docs/architecture.md` and `CONTEXT.md`
- [ ] Browser test against the criteria below
- [ ] Ask before merging to `main`, which publishes the app

## Open questions

- None. Tom chose the server route on 2026-12-31

## Acceptance criteria

- [ ] Three minutes in a lesson adds three minutes to today, give or take five seconds
- [ ] Home, Settings, a locked phone and the Report sheet add nothing
- [ ] A lesson left untouched for ten minutes adds about one
- [ ] A story playing for longer than a minute without a tap is counted in full
- [ ] Closing the app in the middle of a lesson loses no more than five seconds
- [ ] A lesson across midnight is split between the two dates
- [ ] Progress saved by the live version loads with nothing lost
- [ ] On Tom's phone, with the app closed, the reminder arrives at the chosen time on two days running
- [ ] No reminder comes on a day already practised and synced, and none after it is turned off
- [ ] One person cannot read or change another's reminder
- [ ] Minutes from two phones on the same day are added together after both sync
- [ ] New parts fit at 375 x 620, with 44 px targets, 4.5:1 text contrast and no console errors
- [ ] `npm run validate:curriculum` and `npm run build` pass, and no dependency is added
