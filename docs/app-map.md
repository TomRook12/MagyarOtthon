# Magyar Otthon — App.jsx Structural Map

> **Read this before opening `src/App.jsx`.** This file covers schemas, constants, and
> section locations — the stable structural knowledge Claude needs most often.
>
> Line numbers are intentionally absent — they shift with every lesson addition.
> Use `Grep` on the exact banner text below to jump to any section.

---

## Keeping This Doc Fresh

Update this file when any of the following changes:

- A new field is added to the **lesson schema** or **phrase schema**
- A new **`gen*` question-generator function** is added or renamed
- A new method is added to **`useStats`**
- A key is added to or renamed in the **`C` colour object**
- A new **top-level section banner** is added to App.jsx
- **`STORAGE_KEY`** changes

**Do NOT update** for: new lessons appended, lesson count changes, or phrase text edits.
`lesson-scout` tracks IDs and phrase content dynamically.

---

## A. Section Map

Grep the exact banner text to jump to any region of App.jsx.

| Banner (grep for this exact string)      | What lives here                                             |
|------------------------------------------|-------------------------------------------------------------|
| `// ─── LESSON DATA`                     | `BANDS`, `TRACKS[]`, `LESSONS[]` (Word practice). The Path's data is not here: it is in `src/content/` (see below) |
| `src/content/` (not `App.jsx`)           | The Path. The app reads `path.mjs`, which loads Stages 3 up when needed (ADR 0016); scripts read `index.mjs`, the same with every Stage loaded. `stage-1.mjs`: `MOMENTS[]`, `WORDS[]`, `WORD_LESSONS[]`, `SOUND_WORDS[]`, `SOUND_LESSONS[]`, `LEVELS[]`. `stage-2.mjs`: `SENTENCES[]`, `PATTERNS[]`, `MIXES[]`, `CHATS[]`, `STORIES[]`, `THREADS[]`. `path.mjs` also exports `STAGES[]`, `loadStages(n)`, `stagesLoaded()`, `onStages(fn)`, `sketchOf(kind, id)` and `wordsToCome()`. See C2–C4 |
| `// ─── UTILITIES`                       | `shuffle()`, `normalize()`, `getPrevLesson()`, `isUnlocked()`, Moment helpers incl. `suggestMoment()` (`// ── Moments:` block), Sound helpers (`getSoundWord()`, `getSoundLesson()`, `buildSoundLesson()`, `cutWord()`), `deviceInfo()`, `REPORT_KINDS`, `reportContext()`, `reportText()` (`// ── Reports:` block), Path helpers (`// ── Path and progress.` block: `boxLevel()`, endings, `stampComplete()`, `getStep()`, `nextStep()`, `buildWordLesson()`), Stage 2 review helpers (`// ── Review by sentence:` block: `getSentence()`, `BANK`, `wordSpots()`, `wordsIn()`, `canUse()`, `getBank()`, `creditWords()`, `getDuePractice()`), and Stage 2 builders (`// ── Pattern lessons and Mixes:` block: `buildPattern()`, `buildMix()`, `saysIt()`, `replyTiles()`) |
| `// ─── STATS HOOK`                            | `STORAGE_KEY`, `loadStats()`, `saveStats()`, `useStats()` (incl. `moments` with `endings` and `complete`, `lines`, `words`, `wordLessons`, `days`) |
| `// ─── QUESTION GENERATORS`             | All `gen*` functions, `generateQuestions()`                 |
| `// ─── STYLES`                          | `C` colour constants object                                 |
| `// ─── ICONS`                           | `FIG`, `ring`, `ICONS` (22-entry registry), `Icon` component |
| `// ─── SPEECH UTILITY`                  | `speakHu(text, band, onEnd)` (`onEnd` runs when the phone's voice stops or fails; waits a moment after a cancel, or Chrome on Android can lose the line), `stopSpeech()`, `SpeakBtn`, `useHuVoiceAvailable()` hook       |
| `// ─── SMALL COMPONENTS`               | `Header`, `ReportBtn`, `ProgressBar`                        |
| `// ─── QUIZ ENGINE`                    | `QuizEngine` component — question display, answer, feedback |
| `// ─── SPEAKING COACH`                | "Record yourself" in Your turn (`SayCheck`): `useCoach()` hook (mic open/close, 6 s cap, page-hidden and pagehide handling, `prepare()`), `coachLoad()` (dynamic import of `src/speech/*` and `public/speech/model.bin` on the first record only), `coachClip()` (the app's clip loudness, memory only), `coachWav()` (cut to speech, raised toward clip loudness, 16-bit WAV), `COACH_PAIRS` (the only hint wordings), `coachSentence()`, `HuLine`, `CoachSentence`, plus the mic helpers `micDecode`, `micPlay`, `micResample`, `micMono` |
| `// ─── MOMENT PLAYER`                         | `playLine()` (no clip: the phone's voice, and the next line waits for it to end), `useAutoPlay()` (a step's clip on arrival, after a gap), `Stage`, `LessonFrame` (stops the sound when its step is left), one component per step, `PracticeLabel` (the band over due lines before a scene), `MomentPlayer`. Also the `// ── Words and levels:` block: `LevelBar`, `WordPic`, `fillSize()` (picture size that fills the free space), `playWord()`, `playPhrase()`; and the `// ── Asking:` block shared by all questions answered with Check: `CheckFooter`, `Ask`, `AskWord`, `Result`, `HuAnswer`, `answerStyle()` |
| `// ─── SCREENS`                        | `GrammarCard`, `BandReview`, `PrivacyScreen`, `AccountScreen`, `SettingsScreen`, `ScenePicture`, `TrackDetail`, `ReportSheet` |
| `// ─── WORD LESSON PLAYER`               | `WordLessonPlayer` and its steps: `WordIntro`, `WordMeet`, `WordHear`, `WordPick`, `WordPhrase`, `WordFinish` |
| `// ─── SOUND LESSON PLAYER`               | `SoundLessonPlayer`, `SoundIntro`, `SoundFinish` and the step components; `SoundsScreen` (the sounds page) |
| `// ─── STEP PLAYERS`                      | `PatternPlayer`, `ChatPlayer`, `StoryPlayer`, `TalkPlayer` (steps from Stage 2, one screen per question, a miss comes back once), `StepIntro`, `IdeaStep`, `NoteStep`, `PhraseBlock`, `PhraseList`, `ChatTurn`, the sentence questions `SentenceMeet`, `SentenceHear`, `SentenceGap`, `SentenceSay`, and `StepFinish`; `KIND_NAMES`, `STEP_NOTES` |
| `// ─── PATH SCREENS`                    | `TABS`, `TabBar`, `TabTop`, `CogIcon`, `HomeScreen` (the four cards, and `offersBackup()` for the account offer), `LessonsScreen` (the Path), `PathStep`, `PathThumb`, `suggestPlayed()`, `ProgressScreen`, `SceneFinished` (after Tonight), `PracticeSession` (Practice; `PracticeWord` and `PracticeSentence` are its questions) |
| `// ─── APP`                            | `useBackButton()` (the phone's Back button) and `App()` — navigation state (`screen`, `trackId`, `lessonId`, `momentId`, `wordLessonId`, `soundLessonId`, `step`, `practiceFrom`, `remedialPhrases`, `reviewBand`, `practice`, `runId`, `reportPlace`), screen routing. Screens: `home`, `moment`, `words`, `sound`, `step` (a Pattern, Mix, Chat or Story, shown by `StepPlayer`), `progress`, `practise`, `settings`, `track`, `bandreview`, `quiz`. `practiceFrom` is where Practice goes back to |

---

## B. Lesson Schema

Fields marked **required** are checked by the `convention-reviewer` agent.

```js
{
  id:      number,    // stable integer, never reused; keyed in lessonScores
  trackId: string,    // matches a TRACKS[].id  e.g. "bath-time"
  band:    string,    // "A1" | "A2" | "B1" | "B2" | "C1"
  seq:     number,    // 1-based position within the band
  rung:    number,    // 1–7, the progression-ladder rung (see below); required
  title:   string,    // short display title
  sub:     string,    // subtitle for navigation context (optional)
  types:   string[],  // allowed question type names (see Section G)
  phrases: [
    { hu: "kád", pr: "kád", en: "bath", icon: "kád" },
    // hu = Hungarian text   pr = pronunciation guide   en = English
    // All three fields required on every phrase object.
    // icon = optional concept key into the ICONS registry (see Section F). Explicit on
    // the phrase, never derived by stripping articles or endings — "a kád" and "kezed"
    // both point at concept "kád"/"kéz". Currently only rungs 1-2 (lessons 1-5, Bath
    // Time) carry it; a phrase without it behaves exactly as before.
  ],
  tip:     string,    // optional teaching note for the parent
  grammar: string,    // optional grammar card text — B1+ only
}
```

### Rung — the progression ladder

Every lesson climbs one of seven rungs, from bare words to extended speech. `rung`
drives three things: `generateQuestions`' `fill_pool`/`fill_typed` routing (rungs 1–4 get
`fill_pool`, rungs 5–7 get `fill_typed` — see Section G), the shape rules enforced by
`npm run validate:curriculum` (`scripts/validate-curriculum.mjs`, config in
`scripts/curriculum.config.json`), and the human-readable rung name shown in-app.

| Rung | Name | Tokens/phrase | Question types allowed (R9) |
|------|------|----------------|------------------------------|
| 1 | Word | 1 | `match`, `phrase_list` |
| 2 | Marked word | 1–2 | `match`, `phrase_list` |
| 3 | Two-part phrase | 2–3 | `match`, `phrase_list`, `fill_pool` |
| 4 | Simple sentence | 3–5 | `match`, `phrase_list`, `fill_pool`, `sentence_builder`, `true_false` |
| 5 | Full sentence | 4–7 | + `fill_typed` |
| 6 | Linked sentence | 6–10 | + `fill_typed` |
| 7 | Extended speech | 8–14 | + `fill_typed` |

The validator also enforces: rung climbs by at most 1 per lesson and never falls back
(R2); rung sits inside its band's allowed range, e.g. A1 is rungs 1–3 (R8); each lesson's
carry-over (share of its phrases' lexemes already taught earlier in the same track) meets
the rung's minimum, and new-lexeme count stays within the rung's budget (R4/R5); and every
lexeme in a track's lexical spine (`scripts/curriculum.config.json` →
`tracks.<id>.spine`) appears in at least 3 lessons and reaches a lesson at rung ≥ 4 (R6/R7)
— a word taught as a bare noun must eventually be used in a sentence. Run
`npm run validate:curriculum -- --track <id> --verbose` for a per-lesson breakdown of
carry-over and new-lexeme counts when authoring. Only Bath Time has a spine defined today;
see `docs/specs/progression-ladder.md` for the full design.

**Append point for new lessons:** Grep for `// ─── UTILITIES` — the `];` immediately
before that banner closes the `LESSONS` array. Insert the new lesson object before it.

**IDs are permanent.** Never change an existing `id` value — they are keyed in localStorage.

---

## C. TRACKS Registry

```js
const TRACKS = [
  { id:"bath-time",     title:"Bath Time",              emoji:"🛁", color:"#4A9ECC" },
  { id:"bed-time",      title:"Bed Time",               emoji:"🌙", color:"#7B61C1" },
  { id:"getting-ready", title:"Getting Ready",          emoji:"🌅", color:"#E8913A" },
  { id:"mealtimes",     title:"Mealtimes",              emoji:"🍽️", color:"#3A8F6E" },
  { id:"school-run",    title:"School Run",             emoji:"🎒", color:"#C1513A" },
  { id:"park",          title:"Going to the Park",      emoji:"🌳", color:"#5C9E4A" },
  { id:"homework",      title:"Homework & School Prep", emoji:"📚", color:"#8F6E3A" },
  { id:"playing",       title:"Playing",                emoji:"🧩", color:"#C13A8F" },
];
```

Only `"bath-time"` has lesson content in v1. All others appear as locked placeholders.

---

## C2. MOMENTS Schema

`MOMENTS[]` sits in `src/content/stage-1.mjs` (joined by `src/content/index.mjs`), so `validate-curriculum.mjs`
can import it. It is the "Say it tonight" data. Word practice lessons stay in `LESSONS[]` in `App.jsx`.

```js
{ id:"bath-in", title:"Getting into the bath", intro:"…",
  art:"bath", frames:["refuse","curious","eyes","shampoo","in"], audio:"bath",  // pictures and clips
  hours:[[18,24],[0,5]],   // when Home suggests it: [from, to) pairs in 0..24 (18:00 to 04:59)
  weekdaysOnly:true,       // optional: not suggested at weekends (homework, out of the door; absent elsewhere)
  alt:{ refuse:"A child stands on the bath mat…", … },  // one screen-reader description per frame
  spots:{ duck:{x:.435,y:.465,w:.15,h:.13,en:"the duck"}, … },  // fractions of the picture, 0..1;
                                       // optional frames:[…] limits a spot to some pictures
  lines:[
    { id:"come", who:"parent", hu:"Gyere a kádba!", pr:"DYE-re o KÁD-bo", en:"Come into the bath!",
      cue:"…", frame:"refuse", targets:["tub"], decoy:"víz",   // parent lines only
      accept:["…"] },                                         // optional: same words as hu, any order
    { id:"wont", who:"child", hu:"Nem akarok!", pr:"…", en:"I don't want to!" },  // child, praise: no cue
  ],
  scene:["come","wont"],                                      // lines shown on the opening scene
  build:[ { type:"find", line:"duck", frame:"refuse" },       // types: find | make | which
          { type:"make", line:"come", frame:"refuse", after:"curious" } ],
  twistIntro:"…",
  twist:[ { says:"wont", frame:"refuse", replies:[
            { line:"come", frame:"refuse", note:"…" },                 // no end/next: asks again
            { line:"warm", frame:"curious", note:"…", next:1 },        // jumps to twist[1]
            { line:"duck", frame:"in", note:"…", end:true } ] } ] }    // ends the exchange
```

**On screen** (`// ─── MOMENT PLAYER`). A line's Hungarian is never drawn over the picture. `Talk` shows it
under the picture: the child on the left, the parent on the right, with "Your child" / "You" labels
(dropped in the twist and Tonight steps, where three replies or four choices need the room). Its height
is reserved (`TALK_H`, `TALK_BARE`), so the controls below never move. The red ring in `Stage` is the first
spot in `targets` whose `frames` include the picture shown (a spot with no `frames` is in every picture);
if none is, no ring. Meet steps show the line's own picture, `line.frame`.

**Rules** (checked by `validate-curriculum.mjs`, M1–M18): ids unique; every line has `hu`, `pr`,
`en`; parent lines have `cue`, `frame`, `targets`, `decoy`; targets exist in `spots`; spots lie
within 0..1; every frame named is in `frames`; scene, build and twist name real lines; build asks
only parent lines and never repeats a format or line back to back; a cue shares no word with its
line; a decoy is not one of the line's words; each `accept` has the same words as `hu`; every twist
path reaches an `end`; 1,000 seeded runs finish within 30 questions with no adjacent repeats; and
`public/art/<art>/` and `public/audio/<audio>/` hold every frame and line when they exist
(a line marked `noClip` has no recording and uses the phone's own Hungarian voice); M15 every
frame has a non-empty `alt`; M16 `hours` are valid `[from, to)` pairs in 0..24, `weekdaysOnly` is a
boolean, and every hour of a weekday and of a weekend has at least one scene; M17 a find question can be
answered on the picture it is asked on, and `after` is a later picture than `frame`; M18 the middle of a
spot is never inside another spot in the same picture.

**Helpers** (`// ── Moments:` block in `// ─── UTILITIES`, all pure):

| Helper | Does |
|---|---|
| `getMoment(id)`, `getLine(moment, id)`, `sayLines(moment)` | Lookup. `sayLines` returns the parent lines |
| `lineKey(moment, line)` | `"<moment>.<line>"`, the key in `stats.lines` |
| `scheduleLine(prev, gotIt, today)` | Seven boxes (`BOX_DAYS`): 1, 3, 7, 16, 35, 90, 180 days. Got it climbs a box when due; Nearly returns it tomorrow. See ADR 0009 |
| `getDueLines(stats, today, max=2)` | Lines due today, soonest first. Used by the practice before a scene |
| `getPendingTonight(stats, now)` | The Tonight question waiting for an answer, after 60 minutes |
| `suggestMoment(stats, now)` | Home's suggestion. The hour of `now` narrows the scenes; on weekends `weekdaysOnly` scenes drop out. Of those, the one whose lines were said at home least recently wins, never-said first (ties keep `MOMENTS` order). Always one result. Saved progress has no said-date, so "least recently" compares each scene's `moments[id].last` run date |
| `saidAtHome(stats, m)` | Times this scene's parent lines were said at home (sum of `lines[key].said`) |
| `firstFrame(m)`, `lastFrame(m)` | The picture a scene opens on (Scene, Meet, Build, Twist) and closes on (Tonight). Read from the scene's own `frames`, never a fixed name |
| `makeQuestion`, `buildQueue(moment)` | Fills in a build question (shuffled tiles, three options) |
| `checkAnswer(moment, q, answer)` | `make` also accepts every `accept` entry |
| `requeueMissed(moment, rest, q)` | Brings a missed line back after two other questions, at most twice |
| `QUESTION_TYPES` | `["find","make","which"]` |

---

## C3. Path: SOUND_WORDS, SOUND_LESSONS, WORDS, WORD_LESSONS, LEVELS

`src/content/stage-1.mjs` (Stage 1, "First words") and `src/content/stage-2.mjs` (Stage 2, "Asking and answering"), joined by
`src/content/path.mjs`. The Lessons tab is the Path: Levels, each a list of Steps. A Step is a Sound lesson, a Word lesson, a Scene, or a
Stage 2 Pattern, Mix, Chat or Story (section C4). Nothing is locked; the Path only sets the order Home suggests (ADR 0010).

```js
// WORDS[]: `hu` is the form a Scene uses. `pic` (optional) is [moment, frame, spot], a close-up of that picture, drawn as public/art/words/<id>.webp.
// `pic: true` is a word drawn alone, from art/wordPics.ts. It is not written here: src/content/path.mjs adds it for each id in src/shared/word-pictures.mjs.
// WORDS may also carry `also`, `unless`, `only`, `form` and `audio` (its clip folder; default words). See C4.
{ id:"kacsa", hu:"kacsa", pr:"KO-cho", en:"duck", pic:["bath-in","curious","duck"] },

// WORD_LESSONS[]: 4 to 7 words, then a few phrases. Each word is taught in exactly one lesson.
// A phrase `clip` is [audio folder, line id] and reuses that line's clip.
// A phrase `note` is optional: English, 100 characters at most, shown after Check. Only for where the Hungarian and English seem to disagree.
{ id:"first-things", title:"First things", sub:"…", words:["kacsa","zokni","maci","labda","cica"],
  phrases:[ /* from another lesson */ { id:"p-here-where-1", hu:"Itt a kacsa!", pr:"itt o KO-cho", en:"Here's the duck!", clip:["bath","duck"] } ] },

// SOUND_LESSONS[]: five lessons. Each has `sounds` (`letter`, `tip`, `word`, `wrong`, optional `vs`) and an optional `pair` of two word ids (WORDS or SOUND_WORDS).
// LEVELS[]: five levels in Stage 1, 26 steps. A step is ["s", sound lesson id], ["w", word lesson id] or ["m", moment id].
// Stage 2 adds ["p", pattern], ["x", mix], ["c", chat] and ["t", story] steps (C4).
{ id:"first", title:"First words", sub:"Start here if it's all new", steps:[["w","first-things"], …] },
```

A word plays `public/audio/words/<id>.mp3` unless a phrase names a clip.

**Rules** (checked by `validate-curriculum.mjs`, P1–P8): ids unique; every word has `hu`, `pr`, `en`; each word
is taught in exactly one word lesson; every `LEVELS` step exists and every sound lesson, word lesson and scene is on the path
once; in path order, every word a scene's parent lines use was taught in that word lesson or earlier (P4); a `pic`
names a real moment, frame and visible spot (P2); `buildWordLesson` gives valid options and tiles over 200 seeded
runs each way (P5); every clip file exists (P6). P7 checks the sound words and lessons. P8 runs `buildSoundLesson` over 200 seeded runs each way: every answer is among its options, every sound is read, and each is met before it is asked.

**Helpers** (`// ── Path and progress.` in `// ─── UTILITIES`, all pure):

| Helper | Does |
|---|---|
| `LEVEL_NAMES` | `["New","Learning","Sticking","Known"]`, the four learning levels |
| `boxLevel(rec)` | Schedule box to learning level: 0 → New (0), 1–2 → Learning (1), 3–4 → Sticking (2), 5 and up → Known (3) |
| `getWord(id)`, `getWordLesson(id)` | Lookup |
| `sceneEndings(m)`, `foundEndings(stats, m)` | A scene's Endings (Twist replies with `end`, id `"<child line>.<reply line>"`) and those found |
| `lineLevels(stats, m)` | Learning level of each parent line of a scene |
| `isSceneComplete(stats, m)` | Every parent line is Known and every Ending is found |
| `stampComplete(stats, today)` | Sets `moments[id].complete` the first time a scene completes. Never removed |
| `addDay(stats, today)`, `weekDays(stats, today)` | Records a practised day; Monday to Sunday flags for the week strip |
| `addSeconds(stats, seconds, date)`, `weekDates(today)` | Adds study time to a date; the seven dates of this week |
| `goalOn(stats, date)`, `goalState(seconds, goal)` | The goal in minutes on a day (0 = none); minutes, whether reached, minutes left and the part done |
| `useStudyTime(on, runKey, addTime)` | Counts while a screen in `TIMED_SCREENS` is open; pauses after 60 seconds with no tap, key or sound. Below `playLine()`, not a pure helper |
| `LessonTime`, `GoalLine`, `GoalPicker` | Today's minutes on finish screens; the words and bar; the control that sets the goal |
| `getStep([kind, id])`, `stepDone`, `levelDone`, `levelOf`, `nextStep` | A step is done after one run. `nextStep` is the first undone step on the path |
| `getDuePractice(stats, today, max=8)` | Due lines and due words, oldest first, each as `kind` `"line"`, `"sentence"` or `"word"`. Due words are gathered into sentences (C4). Used by Practice |
| `closestToComplete(stats)` | The played, unfinished scene with least left to do |
| `buildWordLesson(lesson, known=false)` | Steps: meet and hear in pairs, then pick each word, then phrase tiles. Options come from this lesson, then earlier words. `known` skips meeting |

---

## C4. Stages, sentences and the Stage 2 step kinds

`src/content/stage-2.mjs` holds Stage 2, "Asking and answering". `src/content/path.mjs` joins it to Stage 1 and exports `STAGES` (one `{ id, title, can, levels }` per Stage), the lists below and `THREADS`. Each step is one of these kinds, listed as `[kind, id]` in `LEVELS[].steps`:

| Kind | List | Step |
|---|---|---|
| `s` | `SOUND_LESSONS` | Sound lesson |
| `w` | `WORD_LESSONS` | Word lesson |
| `m` | `MOMENTS` | Scene |
| `p` | `PATTERNS` | Pattern: one new idea, about 4 minutes |
| `x` | `MIXES` | Mix: nothing new, about 4 minutes |
| `c` | `CHATS` | Chat: the other person speaks, you answer |
| `t` | `STORIES` | Story: listen first, then answer |
| `o` | `TALKS` | Your own words: say something of your own, then hear two model answers (ADR 0014). From Stage 4 |

In `stage-2.mjs`, ids are written in full (`s2-more-q`). `S("more-q")` finds one by its short name; a missing one is kept as `{ missing: true }` so the validator reports it.

`src/content/built/stage-N.mjs` holds the Levels made from drafts (from 2.2 on), in the same shapes. **Never edit it by hand**: change `docs/curriculum/lessons/N.N.md`, review it, and run
`node scripts/build-lessons.mjs`. That also writes `built/outline.mjs`, the lesson list the app shows before a Stage is loaded. It differs from `stage-2.mjs` in this:

| Field | Meaning |
|---|---|
| `SHAPES[]` `{ hu, word, by }` | A known word with a taught ending. `by`: the pattern that taught it, or empty for a plain form. An empty `word` is `meg` on its own, part of a verb |
| `WORDS[].twin`, `sense:{ <token>:"2" }` on a sentence or line | Two words spelt the same (`az`, the; `az`, that). `sense` marks where the second one stands |
| `WORD_LESSONS[].forms` | Forms of known words, met just before the phrases that use them |
| `fresh` | Sentences where a word wears an ending for the first time: heard before they are asked for |
| `PATTERNS[]`, `MIXES[]`: `picture`, `frame` | The scene the lesson opens on, on the Path and before Start. From `- scene: <art folder> @<frame>` in the draft. Without `frame`, the scene's first |
| `PATTERNS[].small` | The pattern is about a small word (`már`), not an ending. No `find`: its shapes say where it is used |
| `picture` | The picture a chat or story shows. Hand-written ones use `scene` |
| `name` on a chat or story line | Who speaks, when it isn't the child or the parent |
| `who` on a chat or story line | The voice: `parent`, `child`, and from Stage 4 `man` or `woman`, picked from the name by `SPEAKERS` in `src/shared/people.mjs`. Chat and story lines in the folders in `NORMAL_SPEED` there are said at normal speed, and `playLine(…,{slow:true})` slows them |
| `STAGE.planned` | From Stage 4: how many Levels the Stage will have, so one live in part is never called finished |

`src/shared/endings.mjs` says what each ending means. `not` and `also` name groups of endings that would also be right, so they are never offered together. `endingSteps()` uses it with `SHAPES` for two question types, `inside` (Find the word) and `ending` (What does the ending do?), in Mixes and at the end of Practice.

```js
// SENTENCES[]: act is "tell" (a command), "ask", or "say" (an answer or a statement).
{ id:"s2-more-q", act:"ask", hu:"Kérsz még?", pr:"kérs még", en:"Do you want some more?",
  accept:["…"], clip:["dinner","more"], review:true, audio:"s2" }
// accept: other word orders that are just as right. clip: reuse [folder, line]. review: met only in Practice.

// WORDS[], optional fields: form, also, unless, only, audio (in stage-1.mjs: `a` has also, `vagy` has unless)
// form: the plain word this is another form of (sajtot: sajt). Crediting one credits both.
// also: other spellings of the same word. unless / only: a pattern id. `unless` stops a word counting where that
// pattern is found; `only` makes it count only there (vagy: "or", not "you are").

// PATTERNS[]: one new idea, on known words
{ id:"do-you-want", title, sub, topic, forms:["kersz"], find:/…/i, idea:"…", pairs:[["kérek","kérsz"]],
  meet:S(…), hear:S(…), gaps:[[sentenceId, "missing word", ["wrong", …]]], make:S(…) }
// forms: word ids the pattern brings in. find: spots the pattern in any sentence (T1, THREADS).
// meet: heard first. hear: the listening step (default: the first two of meet). gaps: choose the missing word.
// make: built from tiles, and said aloud.

// MIXES[]: known words and patterns in new company
{ id, title, sub, topic, note:"…", use:S(…), gaps:[…] }
// note (optional): a short explanation, shown first. use: sentences heard, built or said.

// CHATS[]: the other person speaks; the learner picks each reply
{ id, audio:"s2", title, sub, topic, scene:"<moment id>", intro, lines:[{ id, who:"child", hu, pr, en }],
  turns:[{ says:"<line id>", frame, replies:[{ s:"s2-…", frame, next:<turn index> | end:true, note }] }],
  tonight:["s2-…"] }
// scene: the Scene whose pictures are shown. next: the turn that follows. end: finishes the chat.
// tonight: 3 or 4 sentences offered to say at home, picked by tonightOf() in lesson-format.mjs. Empty only for a draft marked `- tonight: none` (8.7): the chat then ends without asking.

// STORIES[]: listen first, then questions
{ id, audio:"s2", title, sub, topic, scene, lines:[{ id, who:"parent" | "child", name?, frame, hu, pr, en }],
  ask:[{ q, right, wrong:[…] }], keys?:[word ids] }   // `keys`, from Stage 6: words to retell the story with, on its last screen

// TALKS[]: your own words. `lean`: ids of known words to lean on. The learner marks it: wordLessons[id].mark is "could", "nearly" or "not-yet"
{ id, audio:"s4", title, sub, topic, picture, prompt, lean:[…], lines:[{ id, part:"short" | "full", frame, who, hu, pr, en }] }

// THREADS[]: one idea and its route through the Stage
{ id, hu, en, find:/…/i, at:[[kind, id], …], next:{ stage, hu } }   // `done: true` may replace `next`
// at: the steps that use it, in path order. next: what the following Stage does with it.
```

**Rules** (`// ── Stages` block of `validate-curriculum.mjs`, T1–T10):

- **T1** nothing cold: every word and pattern was introduced in an earlier step, or is this step's new thing
- **T2** one new thing: up to 7 words, or one pattern on known words
- **T3** a new item comes back within 3 steps, within 10, and in 8 steps by the end of the next Stage
- **T4** those are 3 different sentences and 2 topics at least
- **T5** no five steps in a row that all bring something new
- **T6** sentences grow by half a word at most from one Level to the next
- **T7** a third of what the learner says is answers or statements
- **T8** every thread is used where it says, in path order, and names its next Stage or is done
- **T9** every pattern, mix, chat and story question can be answered, and every chat ends
- **T10** review of 500 known items takes 15 minutes a day at most, and always runs out. Every word is tested, in full groups of 500: words before a group are known and not due

**Helpers** (`// ── Review by sentence:` and `// ── Pattern lessons and Mixes:` in `// ─── UTILITIES`, all deterministic except the builders, which shuffle):

| Helper | Does |
|---|---|
| `getSentence(id)` | Looks up a sentence in `SENTENCES`, or `null` |
| `BANK` | Every sentence usable in review: `SENTENCES` and the word-lesson phrases, once each by Hungarian text |
| `wordSpots(p)` | Where each word sits in a sentence: `[{ id, at: [token indexes] }]`. Matches `hu` and `also`; a word with `unless` is skipped where that pattern is found, and one with `only` is skipped where it is not |
| `wordsIn(p)` | Ids of the words a sentence practises, plus the base word of each form (`sajtot` also gives `sajt`) |
| `canUse(stats, p)` | True when every word of the sentence is one the learner has started (`stats.words`) |
| `getBank(id)` | True when `id` is in `BANK` |
| `creditWords(words, ids, slipped, today)` | Returns a new `words`: each started word in `ids` is scheduled with `scheduleLine`. A word in `slipped` goes back to tomorrow. Words not yet started are left alone |
| `getDuePractice(stats, today, max=8)` | Due lines, and due words oldest first, cut to `max`. Each due word goes into one usable `BANK` sentence, so due words share sentences: unseen sentences first, then the one holding most other due words, then the one seen longest ago. A sentence is used once. A word with none is asked alone (`kind: "word"`) |
| `buildPattern(item)` | Steps: `idea`, a `meet` for each meet sentence, then shuffled `hear`, `gap`, `make` (3 of `make`) and `say` (2 of `make`) steps, joined by `joinSteps` so one sentence is not asked twice in a row |
| `buildMix(item)` | An optional `note` step, then `hear` for each `use` sentence without a gap, `gap` for each gap, `make` for up to 4 `use` sentences longer than two words, and `say` for 2, joined as above |
| `otherOrder(p, said)` | True when it is right, but in one of its `accept` orders. The screen then says "That works too" and shows the usual order |
| `playTile(hu)` | Plays the word on a tile or gap choice when it has a recording. Never the phone's voice, which would sound like someone else |
| `saysIt(p, said)` | True when the words said, joined by spaces, equal the sentence's own words or one of its `accept` entries |
| `replyTiles(chat, id)` | Tiles for a chat reply: the reply's own words plus one word from another reply that does not belong, shuffled |

Step builders use `sentenceStep(type, id, item)` for each question (`hear`, `gap`, `make`, `say`).

---

## D. Stats / localStorage Schema

**Storage key:** `"magyar-otthon-stats-v3"` (constant `STORAGE_KEY`). Unchanged by the Moment work.

```js
{
  lastActiveLessonId: null,   // number | null — last Word practice lesson opened

  lessonScores: { /* as before */ },
  phraseScores: { /* as before, keyed by phrase.hu */ },

  moments: {                  // keyed by moment id; `last` also orders Home's suggestion. Chats (c steps) are saved here too, for their Tonight line
    "bath-in": { runs: 1, last: "2026-12-26", tonight: { line: "duck", at: 1798300000000, said: null },
                 endings: ["where.duck"], complete: "2026-12-26" },
    // endings: Twist Endings reached. complete: date every line is Known and every Ending found (never removed)
    // tonight.said: null = not asked yet, true = said, `at` restarts when "Not yet"
  },
  lines: {                    // keyed by "<moment>.<line>", so corrections keep progress
    "bath-in.duck": { box: 1, due: "2026-12-27", said: 0 },
    // box 0 = never scheduled; said = times the parent said it
  },

  words: {                    // keyed by word id; same box and due fields as lines
    "kacsa": { box: 2, due: "2026-12-28" },
  },
  wordLessons: {              // keyed by word lesson id, and by the id of each p, x and t step
    "first-things": { runs: 1, last: "2026-12-26" },
  },
  sentences: {                // keyed by sentence id, for sentences in BANK only; the date last used
    "s2-milk-here": "2026-12-26",
  },
  days: ["2026-12-26"],       // dates practised; feeds the week strip only, no streaks
  time: { "2027-01-04": { "k3x9q2ab": 754 } },   // seconds with a lesson or practice on screen, by local date, then by phone (ADR 0015). Read it with secondsOn()
  phoneId: "k3x9q2ab",        // this phone's name in `time`. Never leaves the phone as a field of its own
  goals: { "2027-01-04": 15 },   // daily goal in minutes from that date on, 0 = turned off. Read it with goalOn()

  sync: undefined,  // only once someone has used Account: { userId, email, signedIn, version, base, at, pending, share, outbox }. See src/account/sync.mjs. Never uploaded

  report: null,   // or { kind, text, context: string[] } — the report being written, kept until Clear

  settings: { autoPlayAudio: true, speakingCoach: true },   // see DEFAULT_SETTINGS. backupCardGone: true once Home's offer to back up is turned down. speakingCoach: "Record yourself" in Your turn; old data without it loads as true
}
```

`loadStats()` merges the stored object over `defaultStats()`, and merges `settings` over
`DEFAULT_SETTINGS` key-by-key. New keys such as `moments` and `lines` therefore need **no
`STORAGE_KEY` bump**. Existing v3 data is kept. `words`, `wordLessons`, `days` and `sentences` were added this way (ADR 0010).

---

### Speech files (not in `stats`)

`src/speech/` holds `scorer.mjs`, `judge.mjs`, `limits.json` and `lexicon.json`. `public/speech/` holds
`model.bin` and `LICENSE.txt`. None is loaded at app start: `coachLoad()` imports them on the first "Record yourself"
tap. The service worker precaches them like every build file. Recordings are kept in memory only, never saved.

---

## E. useStats Hook API

Call `useStats()` inside a component. Returns:

```js
const {
  stats,               // full stats object (see Section D)
  recordPhrase,        // (hu: string, correct: boolean) => void
  recordLesson,        // (id: number, score: number, total: number) => void
  markGrammarSeen,     // (id: number) => void
  markLessonPassed,    // (id: number) => void — Remedial pass; leaves best/attempts alone
  setLastActiveLesson, // (id: number) => void
  setSetting,          // (key: string, value: any) => void
  setReport,           // (report | null) => void — the report being written
  getWeakItems,        // (phrases: phrase[]) => phrase[]  — wrong >= right
  markLine,            // (key: string, gotIt: boolean) => void — key = lineKey(); "Got it" climbs a box if due, "Nearly" returns tomorrow
  finishMoment,        // (id: string, lineId: string) => void — counts a run, picks the Tonight line, starts its wait
  answerTonight,       // (id: string, said: boolean) => void — "I said it" logs said; "Not yet" restarts the wait
  recordEnding,        // (id: string, endingId: string) => void — saves an Ending when the Twist reaches it; completes the scene if it was the last
  markWord,            // (id: string, gotIt: boolean) => void — schedules a word in the same boxes as a line
  finishWordLesson,    // (id: string) => void — counts a run of a word lesson, and the day
  markSentence,        // (p: sentence, slipped?: string[]) => void — a sentence said in Practice credits its due words; `slipped` ids go back to tomorrow
  finishStep,          // (kind, id, { well?, badly?, forms?, tonight?, mark? }) => void — ends a p, x, c, t or o step. `forms` (word ids) are scheduled; `well` sentences credit their words, `badly` ones credit none; `tonight` (chats) sets the Tonight line
  finishPractice,      // () => void — records the day as practised
  addTime,             // (seconds, date, now?) => void — adds study time. `now` writes to the phone before returning
  setGoal,             // (minutes: number) => void — the daily goal from today on; 0 turns it off
} = useStats();
```

Never call `localStorage` directly — all persistence goes through `useStats`.

---

## F. Constants Reference

### Colour palette — `C` object (`// ─── STYLES` section)

```js
const C = {
  bg:     "#F6E8C6",  // page background
  card:   "#FFF9EA",  // cards, tiles
  border: "#2B2724",  // tile and button outlines (12.2:1 on bg)
  line:   "#DCCDA6",  // dividers and rules — decorative only, never a text colour
  text:   "#2B2724",  // body text
  sub:    "#6B5A45",  // secondary text (5.4:1 on bg)
  dim:    "#6B5A45",  // muted text — same as sub; must stay 4.5:1 or better
  white:  "#FFFFFF",
  green:  "#3B6B33",  // correct
  red:    "#B8361D",  // wrong, and the main action (never on the same screen)
  amber:  "#8A5208",  // warning / highlight text
  teal:   "#244E4A",  // buttons, with white text
  mustard:"#E9AE34",  // play and highlight — a fill, never a text colour
  silver: "#82868B",  // the settings cog, and tabs that are not open yet
};
```

Always reference as `C.key` in style props. Raw hex anywhere else is a convention violation.
The Moment work moves the hardcoded colours that were outside `C` into it.

### Icon registry — `ICONS` (`// ─── ICONS` section)

22 inline-SVG concept icons for rungs 1–2 vocabulary (lessons 1–5, Bath Time — objects,
body parts, single-word commands). Each entry is a function `color => <>...</>` so it picks
up the active track's colour; body-part icons are drawn on a shared figure (`FIG`) with the
target part highlighted in `C.amber`. Icons also draw on `C.dim`, `C.red`, and `C.text` for
outlines, the "stop" pictogram, and small accent dots respectively — never a raw hex.
Look up an icon with the `Icon({name, color, size})` component; an unknown `name` renders
nothing rather than crashing, so a typo'd `icon` key degrades silently to today's behaviour.

**This section must stay below `// ─── STYLES`.** `scripts/validate-curriculum.mjs` imports
App.jsx by splitting the file on the exact string `"// ─── STYLES"` and evaluating only what
precedes it (JSX-free). `ICONS` is JSX and reads `C`, which is defined above the ICONS
banner but still below the split — placing it above `// ─── STYLES` throws `C is not
defined` on import. **Never import `ICONS` or `Icon` into a question generator** (anything
in `// ─── QUESTION GENERATORS`, which lives above the split) — generators may only read
`phrase.icon`, a plain string in the lesson data.

---

## G. Question Generator Interface

All generators live in the `// ─── QUESTION GENERATORS` section.

| Function | Signature | `type` field | Key return fields |
|----------|-----------|--------------|-------------------|
| `genTF` | `(p, all)` | `"true_false"` | `prompt` (hu), `promptPr`, `shown` (en string), `answer` (bool) |
| `genFill` | `(p, all)` | `"fill_pool"` | `prompt` (en), `display` (hu with blank), `answer` (word), `options[]`, `fullHu`, `pr` |
| `genMatch` | `(phrases)` | `"match"` | `pairs: [{hu, en}]` (4 pairs) |
| `genReconstruct` | `(p)` | `"sentence_builder"` | `en` (English prompt), `tiles[]` (shuffled), `correctTiles[]` |
| `genPhraseList` | `(p, all)` | `"phrase_list"` | `prompt` (hu, played as audio), `promptPr`, `answer` (hu), `options[]` (4 hu strings) |
| `genTyped` | `(p)` | `"fill_typed"` | `prompt` (en), `answer` (hu), `pr` |
| `genPicturePick` | `(p, all)` | `"picture_pick"` | `prompt` (hu, played as audio), `promptPr`, `answer` (hu), `options[]` (4 `{hu, icon}`) |

All generators also return `phrase` — the source phrase object.

**Entry point** (the only function components should call):

```js
generateQuestions(lesson, weakItems, huVoiceAvail, count = 15, distractorPool = null)
// → question[] — shuffled, length = count
// phrases are drawn without replacement (a shuffled bag, reshuffled on exhaustion), a
// declined draw does not consume its phrase's turn, and no two adjacent questions share a
// phrase.hu — see peekPhrase()/build()/separateAdjacent() below
// weakItems are triple-weighted in the selection pool, so they cycle through the bag more often
// match is only generated when lesson.phrases.length >= 4; generated at most once per session
// true_false is removed and phrase_list added if huVoiceAvail === false
// fill_typed is replaced with fill_pool if lesson.rung <= 4 (routes by rung, not band)
// distractorPool (>= 4 phrases) supplies wrong-answer options; defaults to lesson.phrases
```

**No back-to-back repeats.** `generateQuestions` draws phrases from a shuffled "bag"
(`peekPhrase()`, cursor `bi` over `shuffle(pool)`, reshuffled when the cursor runs past the
end) instead of sampling `pool[random]` with replacement — every phrase in the pool is used
once before any repeats. The `build(type)` helper wraps the draw: it only advances `bi`
(commits the phrase) when the generator actually produces a question, so a declined draw
(most commonly `match` after its first use) does not burn that phrase's turn — an earlier
version advanced the cursor unconditionally and could drop a phrase from the run entirely.
`match` is generated without a draw at all, since `genMatch` ignores the phrase argument and
picks its own four phrases.

After building and shuffling the question array, `separateAdjacent()` (next to `shuffle()`
in `// ─── UTILITIES`) rebuilds the order from scratch — greedily placing, at each step, the
phrase with the most questions left that isn't the phrase just placed — rather than trying
to swap individual collisions. `match` questions have no adjacency key (their `phrase` field
is only the first of their four pairs) and are held aside as filler that resets the
"just placed" phrase, so a match can separate two instances of the same phrase. This has no
last-index blind spot (an earlier swap-based version did, since a collision at the final
index has nothing later to swap with) — it fails to fully separate only when one phrase
holds more than half the run's slots, which is exactly the intended one-phrase Remedial
case: it hammers that phrase by design rather than looping forever.

**Narrow pools.** Remedial and Band Review pass a small `lesson.phrases` (as few as one
phrase) with the full lesson as `distractorPool`. Questions come from the narrow pool;
options come from the wide one. Without this split, `genPhraseList` yields a single option
and `genFill` has no distractors. Any new generator that builds options from its `all`
argument must receive `dis`, not `all`.

**Every type may decline.** `genMatch` (< 4 phrases), `genFill` (single-word phrase),
`genReconstruct` (outside 3–7 words), and `genPicturePick` (phrase has no `icon`, or fewer
than 3 *other* phrases in the distractor pool carry one) return `null`. `generateQuestions`
falls back to `genPhraseList` / `genTyped` — which never decline — if nothing else produced
a question. Keep that fallback if you touch the selection loop; without it a narrow pool can
yield an empty question array and crash `QuizEngine`.

`genPicturePick` dedupes its distractors on `icon`, not `hu` — lesson 5's phrases (`kezed`,
`lábad`, ...) resolve several different `hu` strings to the same `icon` (`kéz`, `láb`, ...),
and deduping on `hu` would let two tiles show the same picture.

**Never** call `gen*` functions directly from components. All quiz question creation goes
through `generateQuestions`.

**Generators decline silently, so declaring a type does not mean it will appear.** If you
add a generator or change a length constraint, `npm run validate:curriculum` rule R10 will
catch lessons whose declared types can no longer be built — it runs the real
`generateQuestions` per lesson and fails any type that never surfaces. Run it after any
change to this section.

---

## H. Unlock Logic

```js
getPrevLesson(lesson)  // → lesson | null — finds the immediately preceding lesson in track
getNextLesson(lesson)  // → lesson | null — exact inverse; null at the track's last lesson
isUnlocked(lesson, lessonScores)  // → boolean — true if prev is null OR prev.passed
```

`getNextLesson` crosses band boundaries via `getNextBand`, so an empty band cannot strand
the learner. It drives the results screen's **Next lesson →** button.

Band order for crossing band boundaries: `A1 → A2 → B1 → B2 → C1` (the `BANDS` constant).
The first lesson of A1 in any track is always unlocked.

### Band helpers (`// ─── UTILITIES`)

```js
getBandLessons(trackId, band)        // → lesson[] sorted by seq
getBandTypes(trackId, band)          // → string[] — union of the band's question types
isLastLessonOfBand(lesson)           // → boolean — drives the Band Review offer
getNextBand(lesson)                  // → band | null — null at the track's final band
getBandReviewItems(trackId, band, phraseScores, count = 5)  // → phrase[], hardest first
```

---

## I. Workflow Cheat-Sheet

### Add a lesson

1. Run **lesson-scout** agent → confirms next available ID, flags any duplicate phrases
2. Grep `// ─── UTILITIES` → the `];` immediately before that banner closes `LESSONS[]`
3. `Edit` App.jsx — insert the new lesson object before that `];`
4. Update **Section C** of this doc if a new track is added

### Add a quiz type

1. Grep `// ─── QUESTION GENERATORS`
2. Add a new `gen*` function (must return `{type, phrase, ...}`). If it needs a drawing —
   not just data — reach for `Icon`/`ICONS` (`// ─── ICONS`): remember that section sits
   *below* the `// ─── STYLES` split `scripts/validate-curriculum.mjs` evaluates on import,
   so a generator (which lives *above* that split) may only read a plain data field like
   `phrase.icon`, never import `ICONS`, `Icon`, or `C` directly.
3. Add the new type to the `gen()` dispatch inside `generateQuestions`
4. Handle the new `type` in the `QuizEngine` component (`// ─── QUIZ ENGINE`)
5. Update **Section G** of this doc

### QuizEngine modes

`QuizEngine` runs in three modes, set by the `mode` prop:

| mode | count | Pool | On completion |
|------|-------|------|---------------|
| `"lesson"` (default) | 15 | `lesson.phrases`, weak items triple-weighted | `recordLesson()` |
| `"remedial"` | 8 | `pool` — phrases missed in the failed attempt | `markLessonPassed()` at ≥ 80% only |
| `"review"` | 5 | `pool` — `getBandReviewItems()` | nothing written; advisory |

**Results-screen callbacks.** `onFinish` (back to the track), `onRemedial(missed)`,
`onBandReview(lesson)` and `onNextLesson(lesson)`. `onNextLesson` is wired straight to
`App()`'s `openLesson`, which resets Remedial state, bumps `runId` so questions regenerate,
and routes through the grammar card when the next lesson has one — do not add a second
navigation path. The button renders only when the run was passed in `"lesson"` or
`"remedial"` mode and `getNextLesson` returns an unlocked lesson; at a band's last lesson
the Band Review offer stays primary and it drops to the secondary style beneath.

Remedial and Band Review write `phraseScores` per answer like any other question. Neither
creates a `lessonScores` entry. Remedial state lives in `App()` React state only — it is
never persisted, so a reload returns to the parent lesson.

### Add a stat field

1. Grep `// ─── STATS HOOK`
2. Add the field to the default object in `loadStats()`
3. Add or update a method in `useStats()`; expose it in the return object if callers need it
4. Update **Sections D and E** of this doc

### Add a setting

1. Add the key to `DEFAULT_SETTINGS` (`// ─── STATS HOOK`) — no `STORAGE_KEY` bump needed
2. Read it as `stats.settings.<key>`; write it with `setSetting(key, value)`
3. Add a control to `SettingsScreen` (`// ─── SCREENS`)
4. Update **Section D** of this doc
