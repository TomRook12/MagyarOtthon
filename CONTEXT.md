# Magyar Otthon — Domain Glossary

> Canonical terms for the Hungarian Daily Life App. Implementation details do not belong here.
> Update this file as terms are resolved in design sessions.

---

## Path
The learning order, shown on the Lessons tab: three Stages, seventeen Levels and 155 Steps, starting with The sounds. Each Word lesson comes before the Scenes that use its words. Nothing is locked. Home suggests the next unfinished Step, and any Step can be opened. Defined by `LEVELS`. See ADR 0010 and ADR 0012.

## Level
A group of Steps on the Path, such as "First words" or "Your things". A Level is not a Band. A Band is a CEFR stage inside one Track of Word practice, and Bands gate lessons. A Level only orders the Path and locks nothing. Do not confuse a Level with the four learning levels below.

## Stage
A group of Levels with an "I can" goal, such as "Asking and answering". A Stage is not a Band: it says what the learner can do and locks nothing. Each Stage is a place to stop: its last Step says what the learner can now do.

## Shape
A known word wearing an ending that a pattern has taught, such as `boltba` (bolt, into). It is not a word of its own: it credits the plain word, and counts as known once the word is started and the pattern done. A word that changes too much to work out is a form instead, taught by name (`vizet`).

## Step
One item on the Path: a Sound lesson, a Word lesson, a Scene, a Pattern, a Mix, a Chat, a Story or Your own words. A Step is done once it has been run once.

## Thread
One idea and its route from first meeting to free use, such as `még` (more, still, yet). Each Thread moves through Stages.

## Pattern
One new pattern on known words: a Step that adds a sentence shape, not new words.

## Mix
A Step with nothing new: known words and patterns in new sentences.

## Chat
A short talk with a child. They speak, the learner chooses what to say in English, then builds it in Hungarian. That reply decides what comes next. A Chat ends with a Tonight line.

## Story
The learner listens, answers three questions, then reads back.

## Your own words
The learner answers a prompt in their own Hungarian, aloud. Then they hear two model answers beside their recording and mark it themselves: I could, Nearly, Not yet. One in every Level from Stage 4.

## Sentence
What the learner says from Stage 2 on. At review, every word in it is credited.

## Word lesson
A short lesson of 4 to 7 words and a few phrases, run before the Scene that uses them. Each word is taught in one Word lesson only. A Word lesson is not a Lesson: a Lesson is a Word practice quiz. Its words are not Items either; an Item is a phrase tracked by Word practice.

## Sound lesson
A short lesson on how one Hungarian sound is written and said, such as `s`, `sz` or `ő`. Five of them open the Path, in the Level The sounds. Each uses example words from `SOUND_WORDS`. It is not a Word lesson: its runs are saved in `wordLessons`, but sounds are not scheduled for practice and are not Words or Items.

## Ending
A reply in a Scene's Twist that ends the exchange. A Scene has one or more. Each is found the first time it is reached and stays found.

## Complete
A Scene is Complete when every one of its parent lines is at Known and every Ending is found. The date is kept, so a line that is later forgotten does not undo it.

## Learning level
How well a word or a parent line is known: New, Learning, Sticking or Known. These are the schedule boxes of ADR 0009 under four names. Learning is boxes 1 and 2, Sticking is boxes 3 and 4, and Known is box 5 or higher. Complete needs every line at Known.

---

## Track (Theme Track)
A daily home-life activity that forms the top-level curriculum unit (e.g. Bath Time, Bed Time, Getting Ready). Each Track contains a full A1–C1 learning arc, independent of other Tracks. A user can begin any Track, though Bath Time is the recommended entry point.

## Band
A CEFR proficiency level (A1, A2, B1, B2, C1) within a Track. Each Band contains 3–5 Lessons. Bands are sequential — a user must complete a Band before the next one unlocks. Each Band has a stated communicative goal (e.g. "I can name things and follow simple instructions"). A Band is not a Level on the Path.

## Lesson
A single unit of learning within a Band. Contains 15–20 questions. Lessons unlock sequentially: a user must pass the current Lesson (score ≥ 80%) to unlock the next. A Lesson is the smallest completable unit in the progression.

## Question
A single interactive prompt within a Lesson. Questions have a type (Fill in the Gap, Match, Sentence Builder, True/False, Phrase List) and belong to exactly one Lesson. Questions are not surfaced individually in navigation — they are internal to the Lesson engine.

## Item
A vocabulary word or phrase that is the subject of a Question. Items are tracked individually for spaced repetition purposes (correct attempts, incorrect attempts, date last seen, date last correct). An Item is not the same as a Question — one Item may appear across multiple Questions and multiple Lessons.

## Remedial
A shortened follow-up Lesson of 8 Questions, generated automatically from the Items a user answered incorrectly in a failed Lesson. Not a full repeat. Passing the Remedial (≥ 80%) unlocks the next Lesson. The Remedial can be reattempted indefinitely.

## Grammar Card
A dismissible explanation screen shown at the start of a Lesson where a new grammatical concept is first introduced. Grammar Cards appear at B1 and above only. They explain the *why* behind a structure; A1–A2 Lessons present grammar implicitly through repeated exposure.

## Rung
A Lesson's position (1–7) on the progression ladder within its Track, from bare words up to extended speech: 1 Word, 2 Marked word, 3 Two-part phrase, 4 Simple sentence, 5 Full sentence, 6 Linked sentence, 7 Extended speech. Rung climbs by at most one per Lesson and never falls back, and must sit inside its Band's allowed rung range (A1: 1–3, A2: 3–4, B1: 4–5, B2: 5–6, C1: 6–7). Rung — not Band — decides whether a Lesson's `fill_typed` questions downgrade to `fill_pool` (rungs 1–4 downgrade; rungs 5–7 keep `fill_typed`). Each Track that defines a lexical spine (`scripts/curriculum.config.json`) is checked by `npm run validate:curriculum`: every spine word must recur across several Lessons and reach a Lesson at rung ≥ 4, so a word taught as a bare noun is guaranteed to eventually appear in a sentence. See `docs/specs/progression-ladder.md` for the full design; only Bath Time has a spine as of this writing.

## Pass
A Lesson outcome achieved by scoring ≥ 80%. Unlocks the next Lesson in sequence.

## Recommended Next
Retired as a card. Home's card now shows the **Next Step** on the Path (see Path and Step, ADR 0010). `lastActiveLessonId` still records the last Word practice lesson opened.

---

## Lesson Schema Fields (canonical)

| Field | Type | Notes |
|---|---|---|
| `id` | integer | Stable, never reused. Keyed in `lessonScores`. |
| `trackId` | string | e.g. `"bath-time"`. Replaces `phase`. |
| `band` | string | `"A1"` \| `"A2"` \| `"B1"` \| `"B2"` \| `"C1"` |
| `seq` | integer | 1-based position within the Band. |
| `rung` | integer | 1–7, the progression-ladder rung. See **Rung** above. |
| `title` | string | Display title. |
| `sub` | string? | Optional subtitle for navigation context. |
| `types` | string[] | Allowed question type names for this Lesson. |
| `phrases` | object[] | `{hu, pr, en}` — vocabulary. All three fields required. |
| `tip` | string? | Optional teaching note for the parent. |
| `grammar` | string? | Optional grammar card shown before Lesson. B1+ only. |

**Retired fields:** `phase`, `aud`, `pat`, `patternId`.

## lessonScores Entry

```js
lessonScores: {
  "1": { best: 55, attempts: 2, passed: true, grammarSeen: true }
}
```

`best` = highest raw score from any main-lesson attempt. `passed` = true once either the main Lesson or its Remedial is completed at ≥ 80%. Unlock logic reads `passed`, not `best`. `grammarSeen` = true once the grammar card has been dismissed; card is skipped on all subsequent attempts.

## Remedial
A Remedial is ephemeral — built in-memory from the wrong answers of a failed Lesson, never persisted to localStorage. If the app is closed mid-Remedial, the user returns to the failed Lesson. Passing the Remedial sets `passed: true` on the original Lesson's `lessonScores` entry.

## Moment
One short scene in the "Say it tonight" lesson: a picture, a few lines of Hungarian, and a Twist where the child answers back. There are eight Moments, one per daily situation: `bath-in` (Getting into the bath), `dress-up`, `out-door`, `park-home`, `homework`, `dinner`, `hide-seek` and `bed-in`. Stored in `MOMENTS[]`. A Moment has no score, no pass mark and no Remedial. Each has `hours` (when Home suggests it) and, for some, `weekdaysOnly`.

## Line
One sentence in a Moment. A `parent` Line is said by the parent, taught, tested and scheduled. A `child` Line is only heard. `praise` is the app's own "Ügyes vagy!". A parent Line has a `cue`, a `frame`, `targets`, a `decoy` and an optional `accept` list. A Line is saved under `"<moment id>.<line id>"`.

## Frame
One picture in a Moment's `frames` list: the same two characters in one pose. Stored as `public/art/<art>/<frame>.webp`. Each Frame has its own `alt` description for screen readers, stored with the Moment.

## Spot
A named area of a Frame, as fractions of the picture (`{x, y, w, h}`, each 0 to 1). A Find question is answered by tapping a Spot. Spots hold at any screen width.

## Twist
The child's reply in step 5 of a Moment, and the parent's choices after it. Each choice either ends the exchange, moves to a later exchange (`next`), or hides itself and asks again.

## Tonight
The last step of a Moment: the parent chooses one Line to use that day. The screen says "today", because some Scenes happen in the morning. The next visit asks whether it was said. "Not yet" restarts the wait. "I said it" counts the Line as said. Then the Scene finished screen opens.

## Speaking coach
A trial in "Your turn" of a Moment. The parent records a Line, hears the clip and then the recording, and may get one Hint. It runs on the phone, saves nothing and never changes the schedule. See ADR 0011.

## Hint
The one thing the Speaking coach points out: a sound in a word that seemed to be said as another sound. No Hint does not mean the Line was right.

## Suggestion
The scene card on Home that suits the time of day. It shows only a Scene already played, beside the next Step and not instead of it. The hour (`hours`) narrows the scenes, and on weekends `weekdaysOnly` scenes drop out. Of those, the one whose lines were said at home least recently wins, never-said first. If none fit the time, any played Scene is used. Only when every Step is done does the card fall back to all scenes. Saved progress has no said-date, so "least recently" compares each scene's last run date.


## Daily goal
Minutes a day the learner chooses to aim for. Optional, and off until set. A change counts from that day, so earlier days keep the goal they had. A missed day is never marked.

## Study time
Minutes with a lesson or practice on screen, counted by themselves. Counting pauses after a minute with no tap, key press or sound. Not the same as a practised day, which needs something finished.

## Word practice
The older quiz lessons (the 30 Bath Time lessons). They stay reachable from the Lessons tab during the one-week trial. The terms below (Lesson, Question, Remedial, Band Review and the rest) describe Word practice.

## v1 Scope (what is NOT in the new app)

The main experience is the Path, on the Lessons tab: Word lessons and Scenes, in five Levels, the first being The sounds (ADR 0010, which amends ADR 0004). Word practice, the old quiz lessons, stays reachable. A small progress page shows Scenes, Words and the days practised this week, and Practice runs the items that are due. Not in the app: streaks, points, percentages, accounts, sync between devices, story/listen modes, flashcard browse, phrase browse, or time-of-day routing of Word practice. Some of these existed in the previous app and may return post-v1. Lesson-score, phrase-score, Moment and Word data is still persisted; the display layer is cut, not the tracking. `days` records practised days for the week strip only. It is not a streak. Minutes studied and an optional daily goal are back (ADR 0015).

## Screen Inventory

| Screen | Triggered by |
|---|---|
| Home | App launch, or the first tab. Today (minutes and the daily goal), then four cards: Daily practice, Next lesson (the next Step), Repeat a lesson (a played Scene for this time of day) and Progress |
| Lessons | The second tab. The Path: the Levels as lists of Steps, and a link to Word practice |
| Sound lesson | Start, or a tap on a sound Step. Steps: meet the sound, fill its letter by ear, read a word's guide, tell two words apart, then finished |
| Sounds | Progress, its sounds link. Every sound, to look up again |
| Word lesson | Start, or a tap on a word-lesson Step. Steps: meet and hear, pick, phrases, then finished |
| Moment player | Start, or a tap on a Scene Step. Steps: Practice (up to two due lines, labelled as such), Scene, Meet, Build, Your turn, Twist, Tonight |
| Scene finished | After Tonight. Shows the Scene's learning levels and any new Ending; Done, Repeat, or the next Step |
| Pattern | Start, or a tap on a Pattern Step. One new pattern, on known words |
| Mix | Start, or a tap on a Mix Step. Known words and patterns in new sentences |
| Chat | Start, or a tap on a Chat Step. The learner speaks; the reply decides what comes next; ends with Tonight |
| Story | Start, or a tap on a Story Step. Listen, answer three questions, read back |
| Your own words | Start, or a tap on its Step. Talk, compare with two model answers, mark it |
| Progress | Home link. Words and lines by learning level, and Scenes played. Leads to Practice when items are due |
| Practice | Daily practice on Home, or Progress. Due words, asked in sentences, oldest first. Up to two due lines also come up before a Scene, under the same name |
| Word practice | The "Old word practice" link on Lessons |
| → Track Detail | Tapping a Track in Word practice |
| → Lesson flow | Tapping a Lesson card (unlocked) |
| → Grammar Card | Shown at lesson start if `lesson.grammar` exists (B1+) |
| → Quiz Engine | Immediately after Grammar Card (or lesson start if no card) |
| → Results Screen | After final question answered |
| → Remedial Quiz | "Try the Remedial" from Results (failed lesson) |
| Band Review | After passing final Lesson of a Band (advisory, skippable) |
| Settings | The cog on any tab. Audio auto-play toggle, and a temporary mic test |
| Report | The Report button in any lesson, or the card in Settings. Opens over the current screen; links to a pre-filled Claude Code session or GitHub issue |

No phrase-browse or flashcard mode. The Word practice lesson flow is quiz-only. The Moment player is designed not to be quiz-only: each step changes the picture or is answered in it.

## lastActiveLessonId
A `number | null` stored in stats. Set whenever the user opens any Lesson. Drives the Recommended Next card: null → default to Bath Time Lesson 1.1; if the pointed-to Lesson is already passed → advance to the next unpassed Lesson in the same Track.

## Band Review
A short interstitial screen shown after completing the final Lesson in a Band, before Band N+1 is accessible. Contains 5 questions built from the Items with the highest `wrong` count in the completed Band. Advisory only — no pass/fail threshold; completing it (any score) is sufficient. It is not a gate: the user may proceed to Band N+1 whether or not they attempt it.

## phraseScores Entry (Item-level SRS)

```js
phraseScores: {
  "kád": { right: 3, wrong: 1, lastSeen: "2026-05-20", lastCorrect: "2026-05-20" }
}
```

Keyed by `phrase.hu`. SRS conditions: `wrong >= 2` → flag for early resurfacing; `daysSince(lastSeen) >= 7` → queue. No SM-2 ease/interval fields.

## TRACKS Registry

```js
const TRACKS = [
  { id: "bath-time",     title: "Bath Time",              emoji: "🛁", color: "#4A9ECC" },
  { id: "bed-time",      title: "Bed Time",               emoji: "🌙", color: "#7B61C1" },
  { id: "getting-ready", title: "Getting Ready",          emoji: "🌅", color: "#E8913A" },
  { id: "mealtimes",     title: "Mealtimes",              emoji: "🍽️", color: "#3A8F6E" },
  { id: "school-run",    title: "School Run",             emoji: "🎒", color: "#C1513A" },
  { id: "park",          title: "Going to the Park",      emoji: "🌳", color: "#5C9E4A" },
  { id: "homework",      title: "Homework & School Prep", emoji: "📚", color: "#8F6E3A" },
  { id: "playing",       title: "Playing",                emoji: "🧩", color: "#C13A8F" },
];
```

Only `"bath-time"` has lesson content. The other tracks are locked placeholders in the registry. The Home rebuild for the Moment removes them from the screen; the registry entries stay until Word practice is retired.

## Typed Answer Rules

Input type is decided by **Rung**, not Band: rungs 1–4 get a word pool (`fill_pool`);
rungs 5–7 get free text (`fill_typed`). Accent sensitivity is still decided by Band:

| Band | Accent sensitivity |
|---|---|
| A1, A2 | Insensitive (accents optional) |
| B1, B2, C1 | Sensitive (accents required) |

Band and Rung usually move together (A1/A2 lessons are rung ≤ 4, B1+ lessons are rung ≥
4), but a rung-4 Lesson in a B1+ Band still gets `fill_pool` — the word pool is a shape
property of the sentence, not a property of the Band.

## True/False Audio Fallback

If `hu-HU` TTS is unavailable at session start, all `true_false` questions for that session are replaced by `phrase_list` questions covering the same Items. No error shown to the user.

## TTS Voice Selection

| Band | Voice preference |
|---|---|
| A1, A2 | Female `hu-HU` voice (where available) |
| B1, B2, C1 | Default `hu-HU` voice |

Speech rate: 0.85 at A1/A2, 1.0 at B1+.

## Storage Key

`"magyar-otthon-stats-v3"` — bumped from v2 because the Bath Time progression-ladder rebuild (`docs/specs/progression-ladder.md`) makes Lesson ids 4–21 denote materially different content; see `docs/adr/0006-storage-key-v3.md`. Existing v2 data is abandoned (no migration). The Path added `words`, `wordLessons` and `days` without a bump (ADR 0010).

## Valid Question Type Names

| Name | Description | Generator |
|---|---|---|
| `"match"` | 4-pair matching grid | existing `genMatch` |
| `"phrase_list"` | Hear audio, select written match | new `genPhraseList` |
| `"fill_pool"` | Fill-in-gap with word pool (A1/A2) | existing `genFill` |
| `"fill_typed"` | Fill-in-gap, free text (B1+) | new `genTyped` |
| `"sentence_builder"` | Tap chips to assemble sentence | existing `genReconstruct` |
| `"true_false"` | Hear audio, confirm/deny written phrase | existing `genTF` |
