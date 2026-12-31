# Architecture

## Overview

A static React app, built with Vite and served from GitHub Pages at
`https://tomrook.co.uk/MagyarOtthon`. All progress is in the phone's `localStorage`. Optional
accounts can back it up (see Accounts).

## Files

| Path | What it is |
|---|---|
| `src/main.jsx` | Entry point. Mounts `App` |
| `src/App.jsx` | The whole app: data, logic, styles, components |
| `index.html` | Shell. Links `public/manifest.json` |
| `public/` | Copied as-is into the build: `manifest.json`, icons, and the pictures and audio for the Moment (`public/art/`, `public/audio/`) |
| `scripts/validate-curriculum.mjs` | Checks the lesson, Moment and path data. Run by `npm run validate:curriculum` |
| `vite.config.js` | `base: '/MagyarOtthon/'`, plus the build stamp shown on screen |

## Data

Lesson data sits in `// ─── LESSON DATA` in `App.jsx`. The Path's data sits in `src/content/`, one file per Stage, joined by `src/content/index.mjs`:

- `LESSONS[]`: the 30 Bath Time quiz lessons, now called **Word practice**. Each has phrases,
  question types and a rung on the progression ladder.
- `MOMENTS[]` (in `src/content/stage-1.mjs`): the "Say it tonight" scenes, eight of them, one per daily situation. Each has pictures
  (`frames`), a screen-reader description for each picture (`alt`), the hours Home may suggest it
  (`hours`, with `weekdaysOnly` where it is for weekdays), lines of speech, a build sequence and a
  twist. Its shape is in `docs/app-map.md` (section C2).
- `SOUND_WORDS[]` and `SOUND_LESSONS[]` (in `src/content/stage-1.mjs`, just before `LEVELS[]`): five short lessons on the Hungarian letters an English reader gets wrong, and the example words they use. Their runs are kept in `wordLessons`; sounds are not scheduled.
- `WORDS[]`, `WORD_LESSONS[]` and `LEVELS[]` (in `src/content/stage-1.mjs`): the words, the short word lessons that teach
  them, and the Path that orders sound lessons, word lessons and Scenes into five Levels, starting with The sounds. A word lesson comes before every Scene that
  uses its words. Shape in `docs/app-map.md` (section C3). Levels 2.2 to 3.7 are built from drafts into `src/content/built/`. Parts shared by every screen are in `src/shared/`: `theme`, `wording`, `people`, `pictures`, `endings`. Stage 2 (`src/content/stage-2.mjs`) adds sentences, patterns, mixes, chats and stories: section C4.

The lesson, Moment and path data are checked by `validate-curriculum.mjs`, which imports `src/content/index.mjs` and `App.jsx` up to the `// ─── STYLES`
banner. Nothing below that banner may be needed at import time. New course content goes in `src/content/stage-N.mjs` as data only (`docs/decisions/course-content-outside-app-jsx.md`).

## State

- All persisted state goes through `useStats()`. It saves to `localStorage` under
  `magyar-otthon-stats-v3`.
- Word practice keeps `lessonScores`, `phraseScores` and `lastActiveLessonId`.
- The Moment keeps `moments` (per scene: runs, last visit, the line chosen for tonight) and
  `lines` (per line, keyed `"<moment>.<line>"`: a schedule box, a due date and a count of times said).
  The shape of `moments` and `lines` is unchanged by the eight scenes.
- Each scene also keeps `endings` (the Twist endings reached) and `complete` (the date it became complete; never removed).
- The path keeps `words` (per word: schedule box and due date, as for `lines`) and `wordLessons` (runs and last date).
  `days` lists the dates practised, for the week strip only.
- `time` holds seconds studied by date and phone, and `goals` the daily goal from each date it was changed (ADR 0015). `useStudyTime`
  counts while a lesson or practice is on screen and saves every minute, on leaving, and at once when the app is hidden.
- `STORAGE_KEY` stays `magyar-otthon-stats-v3`. The new keys merge over the defaults (ADR 0010).
- `loadStats()` merges the stored object over the defaults, so new keys need no version bump.

## Accounts

Hidden unless the build names a Supabase project: `.env.production` names the live one for `npm run build`, and `.env.accounts-test` the test one for `npm run build -- --mode accounts-test`. `npm run dev` has none. Design:
`docs/specs/accounts-and-sync.md`.

- `useAccount()` in `App.jsx` decides when to sync and what to say. `AccountScreen` is sign-in and the signed-in view.
- `src/account/sync.mjs` runs one sync; `merge.mjs` joins two copies of progress. Both are pure and tested in node.
- `src/account/outbox.mjs` holds sent reports and shared usage until they reach the server. `useUsage()` in `App.jsx`
  records Steps started, finished and left, without the lesson players knowing.
- Deleting an account is the one job that needs the secret key, so it runs in `supabase/functions/delete-account/`. A
  nightly database job deletes old usage and unused accounts. `PrivacyScreen` states both, so keep them in step.
- The daily reminder (ADR 0016): `sync.reminder` is the time chosen on this phone and `reminders` is the server's copy, kept in
  step by `keepReminder()`. A job every minute calls `supabase/functions/send-reminders/`, and the service worker in
  `vite.config.js` shows the notification.
- `src/account/client.mjs` is the only file that calls Supabase. It is loaded when someone signs in. The library keeps the
  session itself, under `magyar-otthon-auth`.
- The phone keeps the main copy. `stats.sync` records what was last agreed with the server.

## Word practice

- `generateQuestions()` builds each quiz at runtime from a lesson's phrases. Question generators
  are the `gen*` functions in `// ─── QUESTION GENERATORS`.
- The quiz runs in `QuizEngine`. Remedial and Band Review are built in memory from wrong answers
  and are never saved.

## Moment player

`MomentPlayer` runs one `MOMENTS[]` entry through its steps: Practice (when lines are due), Scene,
Meet, Build, Your turn, Twist and Tonight. The design is in `docs/specs/say-it-tonight-bath.md`.
After Tonight comes `SceneFinished`: what moved up, any new Ending, then Done, Repeat or the next Step.
Reaching a Twist Ending saves it straight away (`recordEnding`), so closing the scene does not lose it.

- The rules (queue, answers, schedule) are pure helpers under `// ── Moments:`, above `STYLES`, so
  the validator can simulate them. The components only draw.
- `playLine()` owns all sound. Each play or stop bumps `audioRun`, so a replaced clip can neither
  speak late nor start the next line. If a clip will not play, the phone's Hungarian voice says it.
- The picture box shrinks on short screens. Spots are fractions of it, so they still line up.
- Nothing in the player names a scene's pictures. Opening and closing pictures are the scene's first
  and last `frames`, and the spot buttons are the scene's own `spots`. A scene can therefore use any
  frame names. Alt text comes from the scene's `alt`.

## Word lesson player

`WordLessonPlayer` runs one `WORD_LESSONS[]` entry, built by `buildWordLesson()`. Each pair of words is met and heard,
then every word is picked from three options, then the phrases are built from tiles. A word missed once comes back
once. `WordFinish` writes the result: each word's schedule (`markWord`) and one run of the lesson (`finishWordLesson`).
Tapping an answer only selects it, and plays it when it is Hungarian; **Check** marks it, then **Next** takes its place. The
sound lessons and the scene questions `which` and `make` work the same way; `find` is answered by one tap in the picture.
A word that has a picture shows a close-up of a Scene picture (`WordPic`), drawn large
as its own file in `public/art/words/` so that it stays sharp. Audio goes
through `playWord()` and `playPhrase()`, which reuse a Scene clip where a phrase names one.

## Tabs

`TabBar` sits at the bottom of the tabs only; lessons, practice, Progress and Settings hide it. `App` keeps the open
`tab` in state (not saved), and those screens go back to it. `TABS` lists them: Home, Lessons, and a greyed-out third
that cannot be opened yet. `TabTop` gives each tab its title and the settings cog.

The phone's Back button does what the arrow or ✕ on the screen does. `useBackButton` keeps one browser history entry per
screen away from the tabs (Report counts as one). A new screen that does not go straight back to its tab must be added to
`parent` in `App`. On a tab, Back leaves the app.

`HomeScreen` shows:

- Today: minutes studied, and how far along the daily goal is. Opens Progress, where the goal is set.
- Daily practice: what is due (`getDuePractice`), with Start. Always shown, even with nothing due.
- Next lesson: a card for the next Step (`nextStep`), with a Start button. A Step is done once it has been run once. Nothing is
  locked: any Step can be opened from its row.
- Repeat a lesson: a row for a played Scene that suits this time of day (`suggestPlayed`). It takes the played scenes whose `hours`
  fit now (on weekends `weekdaysOnly` scenes drop out), least recently said at home first. Not shown when it is the
  next Step.
- A "Last time you picked" prompt when a Tonight line is waiting for an answer (`getPendingTonight`).
- Progress: a link to `ProgressScreen`.

`LessonsScreen` is the Path (ADR 0010), not a grid. It shows:

- The Levels, each a list of Steps. Only the Level you are on starts open. `PathStep` shows a word lesson's known
  words, or a Scene's Endings, its lines' learning levels and a Complete mark.
- A link to Word practice.

When every Step has been run, the Next lesson card reads "You've been through the whole path" and offers `suggestMoment`.

`ProgressScreen` counts words and lines by learning level and leads to Practice, which runs what is due
(`getDuePractice`, in `PracticeSession`). `ScenePicture` and `NextPic` draw the pictures. If a file is missing, a
tinted box stays in its place, so the title still reads.

## Pictures, audio and offline

- Pictures are `.webp` files in `public/art/<art>/`, one per frame. Audio is `.mp3` in
  `public/audio/<audio>/`, one per line. See ADR 0008.
- `vite.config.js` writes `dist/sw.js` at build time. It keeps the app, pictures and Stage 1 sound from the first visit, later sound Stage by Stage, and unchanged files across updates (ADR 0013), so a lesson runs in
  aeroplane mode after one online visit. The file list is read from `dist/` at build time, so new
  pictures and clips are cached with no list to edit. It is scoped to `/MagyarOtthon/` and deletes only its own
  caches, because other projects share the domain.
- A new version is fetched in the background and used the next time the app is fully closed and
  reopened. It never replaces a lesson in progress.
- Nunito is bundled in `public/fonts/`, including the `latin-ext` file that holds ő and ű.
- anidoodle (pictures) and Piper (voice) are authoring tools only. Neither is a dependency.

## Build & deploy

```bash
npm run dev                 # local dev server
npm run build               # writes dist/, stamped with the git commit and date
npm run validate:curriculum # lesson and Moment data checks
```

Merging to `main` deploys: `.github/workflows/deploy.yml` builds and publishes to GitHub Pages.

The build stamp (`__BUILD_SHA__`, `__BUILD_DATE__`) is shown on screen, so a stale client
can be told from a missing feature. Look at it first when an update seems not to have arrived.
