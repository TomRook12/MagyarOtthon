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
- [ ] Settings has a **Daily reminder** row: pick a time, then set up the reminder
- [ ] Minutes work offline and stay on the phone. Existing progress is kept

### Nice to have
- [ ] Totals for the last few weeks, to see the habit over a longer time

### Out of scope
- A daily target in minutes, streaks that reset, points. A missed day shows no minutes and nothing else
- Minutes for days before this is released: they were never saved
- Joining up minutes from two phones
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
| 3 days this week            |     | Daily reminder              |
| (M) (T) (W) (T) (F) (S) (S) |     | A daily event in your       |
|  12   8       15            |     | calendar.                   |
| 35 minutes this week        |     | Time  [ 19:30 ]             |
| 4 hours 10 minutes in total |     | [ Add to Google Calendar ]  |
| 21 days in total            |     +-----------------------------+
+-----------------------------+
```

### The reminder

A web app cannot raise a notification at a set time by itself. Chrome tested a way to do it
([Notification Triggers](https://developer.chrome.com/docs/web-platform/notification-triggers)) but its page
lists the launch as "not started". Something outside the app has to do the reminding:

| | A. Calendar event (recommended first) | B. Notification from the app |
|---|---|---|
| How | The app opens Google Calendar with a daily event filled in; Tom saves it | A small server sends a push message each day |
| Looks like | A calendar notification, with a link to the app in the event | A Magyar Otthon notification that opens the app |
| Changing the time | In the calendar. The app cannot change or remove the event | In Settings |
| Needs | Google Calendar | A server to run and keep running, holding the phone's push address, time and time zone |
| Project rule | Kept | Changes "not server-connected" in `CLAUDE.md`; needs an ADR |

A is recommended first because it needs no server and can be tried before any code is written. If it proves
too clumsy, B replaces it without touching the minutes.

For A, Settings remembers the time picked (`settings.reminderTime`), to fill the box in next time. It must not say the
reminder is on, because the app cannot know whether the event was saved. The event's notification
may default to some minutes before, so the text says to set it to "at time of event".

**To check on Tom's phone first:** the link's daily repeat (`recur`) is not in the documentation we found, and
neither is whether the link opens the Calendar app. A calendar file (`.ics`) is not the plan: the one source we found says
Google Calendar's Android app cannot import one.

### Earlier decisions this changes

- ADR 0004 and "v1 Scope" in `CONTEXT.md` cut time tracking. `completion-tracking` put reminders out of
  scope. A new ADR brings back both, at Tom's request.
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
- [ ] Settings: Daily reminder
- [ ] Update `docs/app-map.md`, `docs/architecture.md` and `CONTEXT.md`
- [ ] Browser test against the criteria below
- [ ] Ask before merging to `main`, which publishes the app

## Open questions

- Reminder A or B? *Tom, after trying the test link*

## Acceptance criteria

- [ ] Three minutes in a lesson adds three minutes to today, give or take five seconds
- [ ] Home, Settings, a locked phone and the Report sheet add nothing
- [ ] A lesson left untouched for ten minutes adds about one
- [ ] A story playing for longer than a minute without a tap is counted in full
- [ ] Closing the app in the middle of a lesson loses no more than five seconds
- [ ] A lesson across midnight is split between the two dates
- [ ] Progress saved by the live version loads with nothing lost
- [ ] On Tom's phone, the reminder arrives at the chosen time on two days running
- [ ] New parts fit at 375 x 620, with 44 px targets, 4.5:1 text contrast and no console errors
- [ ] `npm run validate:curriculum` and `npm run build` pass, and no dependency is added
