# Spec: Minutes, a daily goal and a reminder

> **Status:** In Progress. Tom approved the minutes and daily goal on 2026-12-31. He approved the reminder the same day. It is built and running on the test project, and is not live
> **Branch:** `claude/ecstatic-meitner-dkozln`

## Goal

Help Tom keep up the habit of studying: show how many minutes went into Hungarian each day, let people
set a daily goal and see how far they are towards it, and give a reminder at a time they choose.

## Background

Asked for on 2026-12-31: "One thing that really helps me when studying is the habit of doing it, I want
a way in this app to track my learning habit in minutes as well as schedule a reminder for a set time of day."

Added the same day: "Users should be able to set a goal eg. 15 minutes per day, and know where they are in
achieving that goal."

Today the app saves which days had a finished lesson (`days`), and Progress shows them as a week of circles.
It saves no time.

## Requirements

### Must have
- [x] Minutes are counted by themselves while a lesson or practice is on screen. No timer to start
- [x] Progress shows minutes for each day this week, the week's total and the total so far
- [x] A Today card at the top of Home shows today's minutes
- [x] Anyone can set a daily goal in minutes, change it or turn it off, signed in or not. It is off until set
- [x] With a goal, Home shows how far along today is: "9 of 15 minutes today, 6 to go", with a bar
- [x] The screen at the end of every lesson shows the same, and says so when the goal is reached. Practice ends on Home or Progress, which show it
- [x] Progress shows which days this week reached the goal
- [x] Settings has a **Daily reminder** row: pick a time and get a notification from the app, on or off at any time
- [x] Minutes work offline and signed out. Signed in, they are backed up with the rest. Existing progress is kept

### Nice to have
- [ ] Totals for the last few weeks, to see the habit over a longer time

### Out of scope
- Streaks that reset, points, prizes. A missed day shows its minutes and nothing else
- Weekly goals, different goals for different days, and a goal in lessons or words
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
time: { "2027-01-04": { "k3x9q2ab": 754 } }   // seconds, by local date, then by phone
```

A `useStudyTime` hook in `App` counts, from `screen`, `reportPlace` and page visibility. `useStats` gets
`addTime(seconds)`. Time is saved every minute, on leaving the lesson, and when the app is hidden. The
last one must be written at once, because Android may close a hidden app. Damaged values are dropped on load.
Minutes are rounded down for display; under a minute shows as "under 1".

### The daily goal

- **Setting it:** Progress and Settings both have a Daily goal row, with minus and plus buttons in steps of 5, from 5 to 60 minutes, and Off.
  It starts at 15 when first turned on. The Today card says "Set a daily goal" until one is set or turned off.
- **Reaching it:** the wording changes to "Goal reached: 17 minutes today". It appears on the finish
  screen, never in the middle of a lesson. Minutes keep counting afterwards.
- **Not reaching it:** nothing is marked as failed, and tomorrow starts from zero.
- **Changing it** counts from today. Earlier days keep the goal they had, so a harder goal does not undo them.
- The bar is never the only sign. The words say the same, and screen readers read them.

```js
goals: { "2027-01-04": 15 }   // the goal from that date on, 0 = off. The latest date up to a day is that day's goal
```

It sits outside `settings`, because accounts deliberately do not sync a change in settings between phones, and
a goal should follow the person.

### Screens

```
Progress: the week card             Settings
+-----------------------------+     +-----------------------------+
| 3 days this week            |     | Daily reminder      [ on ]  |
| (M) (T) (W) (T) (F) (S) (S) |     | Skipped if you've already   |
|  12   8       15            |     | reached that day's goal.    |
|              goal           |     | Time  [ 19:30 ]             |
| 35 minutes this week        |     |                             |
| Goal reached on 1 day       |     | Daily goal                  |
| 4 hours 10 minutes in total |     | [-]  15 minutes  [+]  [Off] |
| 21 days in total            |     +-----------------------------+
+-----------------------------+
```

**Home** has a slim Today card above Daily practice. Progress is the last card on Home and starts off-screen, so the goal
does not go there. Tapping Today opens Progress. The Next lesson picture gets shorter, so that Start stays on screen
at 390 x 760 when nothing extra is showing.

![Home with a goal part done, reached, and not set](assets/daily-goal-home.png)

**The end of a lesson** has the same card under the heading, with the minutes this lesson added in yellow. The yellow part grows
into place once, or is simply there with `prefers-reduced-motion`. Nothing appears during the lesson, and nothing has to be
dismissed. With no goal set, it is one line: "9 minutes today".

![The end of a word lesson, part way and with the goal reached](assets/daily-goal-lesson-end.png)

The pictures are mock-ups drawn on the real screens. The scene finish screen has less room, so there the card leaves out its last line.

### The reminder

A web app cannot raise a notification at a set time by itself, so Supabase sends it. This builds on
`accounts-and-sync`.

1. In Settings, a signed-in person picks a time and allows notifications. The phone's push address, the time
   and the time zone are saved in a new `reminders` table, one row per phone, under the same access rules as `progress`.
2. Every minute a database job (`pg_cron`, already used for the nightly tidy-up) finds reminders that are due and
   calls a new Edge Function, `send-reminders`, which sends the push message.
3. The service worker shows it. Tapping it opens the app.

- **Skipped when already done:** with a goal, no reminder once today's backed-up minutes reach it. Without one, no
  reminder if today is in the backed-up `days`. If the phone has not synced since, the reminder still comes.
- The time follows the saved time zone, including clock changes. Opening the app updates the time zone.
- Each reminder is sent once a day at most. A push address that has stopped working is deleted.
- Turning it off, signing out or deleting the account removes the row.
- The database lets a person read only their own rows, and the app never asks for them. The signing key lives in
  Supabase's secrets, never in the repo.
- Signed out, Settings says that reminders need an account. Lessons never do.
- The message says only that it is time for Hungarian. The privacy notice must list the new data, and that the
  message passes through the phone maker's push service (Google or Apple).
- An iPhone needs the app installed on its home screen, with iOS 16.4 or later.

Agreed on 2026-12-31:

- The words are "Time for some Hungarian", with no minutes.
- A phone that is offline at the time gets it if it comes back within two hours. After that it is dropped.
- Each phone has its own reminder, so it only comes where it was turned on.
- If notifications are blocked, Settings says so and explains how to allow them.
- It is tried on the Vercel test site before it goes live.

Limits: the phone must be online to receive it, battery saving can delay it, and it stops if Supabase pauses the free project.

A daily Google Calendar event was the first plan. It is dropped now that there is a server: the app could not
change it, remove it or skip a day already practised.

### Minutes on two phones

Each phone keeps its own seconds for a date, under a random name that stays the same on that phone. Joining two copies takes
the higher number for each phone, and the app shows the sum. Adding up what each phone has added since the last
sync, the first plan, would count minutes twice when an upload arrives but its reply is lost.

`goals` merges by date. If both phones set a different goal on the same date, the higher one is kept.

### Earlier decisions this changes

- ADR 0004 and "v1 Scope" in `CONTEXT.md` cut time tracking. `completion-tracking` put reminders out of
  scope, as did `accounts-and-sync`. A new ADR brings back both, at Tom's request.
- **Daily goals come back.** ADR 0004 and ADR 0010 cut them. The same new ADR brings them back as a choice, off
  until set. Streaks that reset stay cut.
- `docs/handoffs/gamification.md` warns against rewarding time in the app over Hungarian said at home. So
  minutes and the goal are shown plainly, with no points or prizes attached.

## Implementation tasks

- [x] ADR 0015: time tracking, a daily goal and a reminder, amending ADR 0004 and ADR 0010
- [x] Pure helpers: add seconds to a date, week and overall totals, minutes as text
- [x] `useStats`: `time` with a check on load, and `addTime`, which saves at once when the app is hidden
- [x] `useStudyTime`: which screens count, the 60-second pause, sound counted as activity
- [x] `goals` in `useStats`, with a check on load, and helpers for a day's goal and what is left
- [x] Progress week card, and the Today card on Home
- [x] Daily goal row in Progress and Settings
- [x] Today's minutes and goal on every finish screen: scene, word, sound, the other steps, Practice and Word practice
- [x] After accounts are merged: merge rules for `time` and `goals`, with tests
- [x] `reminders` table with access rules, covered by `npm run test:db`
- [x] `send-reminders` Edge Function, its signing keys and the every-minute job, on the test project first
- [x] Service worker: show the notification and open the app when tapped
- [x] Settings: Daily reminder
- [x] Privacy notice
- [x] Update `docs/app-map.md`, `docs/architecture.md` and `CONTEXT.md`
- [x] Browser test of the minutes and goal
- [x] Browser test of the reminder against the criteria below
- [ ] Tom tries it on the Vercel test site, once its build limit clears
- [ ] With Tom's agreement, set up the live project (`supabase/README.md`) before merging
- [ ] Ask before merging to `main`, which publishes the app

## Changes made while building

- Practice has no finish screen of its own: it returns to Home or Progress, where the total is at the top.
- On phones shorter than 700 px, and on the scene finish screen, the goal is a line and a bar without a card or the "added" line, so
  the lines below still fit. The scene picture there went from 132 to 96 px.
- On a 375 x 620 phone the seven words of "Your things" scrolled by 30 px at the end, and now scroll by 84 px. The buttons stay in place.
- The push message is empty, and the words are in the service worker. `send-reminders` makes its own signing key and keeps it
  in Supabase's Vault (ADR 0016).
- Tested against the real test project with a throwaway account: turning on, changing the time, offline, a new push address,
  turning off and signing out. The every-minute job reached Google's push service, which said the made-up address was
  gone, and the row was deleted. Not tested: a real phone, which the first unticked criterion covers.
- On Progress, the goal and the week moved above the sounds link and the word counts.

## Open questions

- None. Tom chose the server route on 2026-12-31

## Acceptance criteria

- [x] Three minutes in a lesson adds three minutes to today, give or take five seconds
- [x] Home, Settings, a locked phone and the Report sheet add nothing
- [x] A lesson left untouched for ten minutes adds about one
- [x] A story playing for longer than a minute without a tap is counted in full
- [x] Closing the app in the middle of a lesson loses no more than five seconds
- [x] A lesson across midnight is split between the two dates
- [x] With a goal of 15 and 9 minutes done, Home says 9 of 15 and 6 to go. At 15 it says the goal is reached
- [x] Raising the goal changes today, and leaves earlier days as they were
- [x] With no goal set, only minutes show, and nothing says a goal was missed
- [x] Progress saved by the live version loads with nothing lost
- [ ] On Tom's phone, with the app closed, the reminder arrives at the chosen time on two days running
- [x] No reminder comes once the goal is reached and synced (or, with no goal, once practised), and none after it is turned off
- [x] One person cannot read or change another's reminder
- [x] Minutes from two phones on the same day are added together after both sync
- [x] New parts fit at 375 x 620, with 44 px targets, 4.5:1 text contrast and no console errors
- [x] `npm run validate:curriculum` and `npm run build` pass, and no dependency is added
