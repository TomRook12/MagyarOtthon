# Spec: Say It Tonight — "Getting into the bath"

> **Status:** In Progress
> **Branch:** `claude/awesome-archimedes-9z80lh`

## Goal

Replace the quiz-only lesson with one short, illustrated, interactive scene that teaches four
lines a parent can say at bath time that same evening. Build **one** lesson in the new format,
use it for a week, and only then decide whether the rest of the app follows.

![Storyboard of the eight screens](assets/say-it-tonight-bath/storyboard.webp)

_The storyboard is a look-and-flow sample, not working code. Where it and the text differ, the
text wins._

## Background

A review on 2026-12-26 (code read, app played at phone size, 1,000 simulated runs per lesson)
found that the lesson itself is what fails to hold attention:

| Finding | Evidence |
|---|---|
| It tests before it teaches | Lesson 1 opens on a question about a word never shown |
| The answer is on screen | A simulated player with no Hungarian and no sound passes lessons 1, 2, 4 and 5 every time |
| It is monotonous | 14 of 15 questions in lessons 1–5 are the same format |
| The payoff is late | The first full sentence is in lesson 9, after 120 questions |
| It never asks you to speak | No prompt anywhere asks for speech |
| It marks correct Hungarian wrong | `Mosd meg a fejed!` fails in lesson 16, whose own grammar card says it is right |
| Nothing returns | `lastSeen` is stored and never read |
| It is hard to look at | Secondary text (`C.dim`) is 2.6:1 on the background, below the 4.5:1 accessibility minimum; card borders are 1.2:1 |
| It does not open offline | No service worker, though `CLAUDE.md` says the app is used offline |

## Requirements

### Must have

**Teaching**
- [ ] Every line is heard, seen in the scene, and given a meaning before it is ever tested.
- [ ] Every line is said aloud at least twice: once in Meet, once from memory in Your turn.
- [ ] No question can be answered by matching text already on the screen.
- [ ] A missed line shows what the chosen answer *means*, then returns after two other questions.
- [ ] No percentage, pass mark, remedial or lock anywhere in the new lesson.

**Interaction**
- [ ] The scene stays on screen for the whole lesson, and every step changes it or is answered in it.
- [ ] No two consecutive questions use the same format.
- [ ] The child answers back, and every reply the parent picks gets its own reaction.

**Look**
- [ ] The light palette below replaces the dark one across the whole app, so old and new match.
- [ ] Body and secondary text meet 4.5:1 contrast. Touch targets are at least 44 × 44 px.
- [ ] All artwork is drawn with anidoodle, in one style, with the same two characters throughout.

**Coming back**
- [ ] The lesson ends by choosing one line to use; the next visit asks whether it was said.
- [ ] Lines return on a spaced schedule, in a two-line warm-up at the start of the next session.

**Reliability**
- [ ] The app opens and a full lesson runs in aeroplane mode, pictures and audio included.
- [ ] Existing progress survives: no `STORAGE_KEY` change.

### Nice to have
- [ ] Record yourself in Your turn and play it back beside the model. On-device only, never stored.
- [ ] Idle motion: the duck bobs, bubbles rise. Off under `prefers-reduced-motion`.
- [ ] A darker evening palette.

### Out of scope
- Any second scene. Bedtime, breakfast and leaving the house wait for the one-week trial.
- Deleting the existing 30 lessons. They stay reachable as "Word practice" during the trial.
- Speech recognition or pronunciation scoring, streaks, points, accounts, sync between devices.

## Design

### The lines

The Hungarian is checked with the `hungarian-teacher` skill; a fluent speaker's eye is still welcome.
Four is the limit: enough for an exchange, few enough to remember by bath time.

| id | Said by | Hungarian | Guide | English | In the picture |
|---|---|---|---|---|---|
| `come` | parent | Gyere a kádba! | DYE-re o KÁD-bo | Come into the bath! | the tub |
| `warm` | parent | Jó meleg a víz! | yó ME-leg o víz | The water's nice and warm! | the bubbles |
| `duck` | parent | Itt a kacsa! | itt o KO-cho | Here's the duck! | the duck |
| `eyes` | parent | Csukd be a szemed! | chukd be o SE-med | Close your eyes! | the child's face |
| `wont` | child | Nem akarok! | nem O-ko-rok | I don't want to! | — |
| `where` | child | Hol a kacsa? | hol o KO-cho | Where's the duck? | — |

The child's two lines are only ever understood, never tested or asked for. "Ügyes vagy!" (well
done) is the app's own praise, spoken in the scene at the end.

### The lesson, step by step

| Step | What you do | What the scene does |
|---|---|---|
| **0. Warm-up** (from the second visit) | See a situation, say the line from memory, reveal, mark "Got it" or "Nearly". Up to two lines that are due | Shows the matching moment |
| **1. Scene** | Press play and listen | Speech bubbles: "Gyere a kádba!" / "Nem akarok!" |
| **2. Meet** (× 4) | Hear the line, tap for its meaning, say it, tap "I said it" | Rings the thing the line is about |
| **3. Build** (5 questions) | See the three formats below | A right answer moves the story on |
| **4. Your turn** (× 4) | Read the situation in English, say the line, reveal, mark "Got it" or "Nearly" | Set to that moment |
| **5. Twist** | The child answers back; choose what to say | Reacts to whichever line you chose |
| **6. Tonight** | Choose one line to use for real | Child happily in the bath |

**Build formats**

| Format | Prompt | Answer | Used for |
|---|---|---|---|
| **Find it** | Audio only, with a "Show me the words" link | Tap the thing in the picture | `duck`, `warm` |
| **Make it** | An English situation ("Call them into the bath") | Tap word tiles into order; one tile is a decoy | `come`, `warm` |
| **Which one?** | A picture and situation ("Shampoo's coming") | Choose from three lines, each playable | `eyes` |

Order: find → make → find → which → make. Missed lines are re-asked after two other questions, in
a different format where the line has one, at most twice. After that the lesson moves on and the
line is simply due sooner. *Make it* checks against an `accept` list, so correct alternatives are
never marked wrong ("A víz jó meleg!" is as good as "Jó meleg a víz!").

**The twist**

| The child says | You choose | What happens |
|---|---|---|
| Nem akarok! | Gyere a kádba! | Arms fold tighter: "Nem akarok!" Choose again |
| | Jó meleg a víz! | Child edges over, curious → next exchange |
| | Csukd be a szemed! | Child claps hands over eyes, still on the mat. Choose again |
| Hol a kacsa? | Itt a kacsa! | Into the bath → end |
| | Jó meleg a víz! | Child checks the water, finds no duck. Choose again |
| | Gyere a kádba! | Into the bath, still hunting for the duck → end |

Choosing again hides the line just used, so the exchange always ends.

### Home

One card and one button. If a line is waiting from last time, that question comes first ("I said
it" / "Not yet"). A quiet count shows lines said for real. The locked "Coming soon" tracks go; the
old lessons sit behind one "Word practice" link.

### Colours

Taken from the artwork, so the interface and the pictures belong together. `C` keeps its key names
where the meaning is unchanged. The 17 hardcoded colours outside `C` (`#5FD4A0`, `#FF8888`,
`#9A9BAA`, `#fff`) move into it.

| Key | Now | New | Use | Contrast |
|---|---|---|---|---|
| `bg` | `#0F1117` | `#F6E8C6` | page | — |
| `card` | `#161822` | `#FFF9EA` | cards, tiles | — |
| `border` | `#1E2030` | `#2B2724` | tile and button outlines | 12.2:1 |
| `text` | `#E8E6E1` | `#2B2724` | text | 12.2:1 |
| `sub`, `dim` | `#7A7B8A`, `#555668` | `#6B5A45` | secondary text | 5.4:1 |
| `green` | `#3A8F6E` | `#3B6B33` | correct | 6.0:1 on card |
| `red` | `#D94A4A` | `#B8361D` | wrong; main action | 4.6:1 on page |
| `teal` (new) | — | `#244E4A` | buttons | 9.3:1 with white |
| `mustard` (new) | — | `#E9AE34` | play, highlight | 7.5:1 with text |

Colour never carries meaning alone: right and wrong also use a word or symbol. `red` marks both the
main action and wrong answers, so the two never appear on the same screen.

### Artwork

Drawn with [anidoodle](https://github.com/alexgreensh/anidoodle) (Apache-2.0) in its **mid-century
gouache** style. It draws pictures from code, so the characters stay identical between frames and a
colour can change without redrawing. It is an **authoring tool only**: it never enters
`package.json`, and the app ships plain `.webp` files.

| Frame | Shows | Status |
|---|---|---|
| `bath-refuse` | Arms folded on the mat | Done ([view](../../public/art/bath/refuse.webp)) |
| `bath-in` | In the bath, foam on head | Done ([view](../../public/art/bath/in.webp)) |
| `bath-curious` | Leaning over the rim | Done ([view](../../public/art/bath/curious.webp)) |
| `bath-eyes` | Hands over eyes, on the mat | Done ([view](../../public/art/bath/eyes.webp)) |
| `bath-shampoo` | Shampoo about to be poured | Done ([view](../../public/art/bath/shampoo.webp)) |

Each frame is 1080 × 1000, five of them about 300 KB in total. The child is always clothed or
covered by the tub and foam. Hotspots are fractions of the frame, not pixels, so they hold at any
width.

Source: [`bathScene.ts`](assets/say-it-tonight-bath/bathScene.ts). To re-render, outside this repo:

```bash
node <anidoodle>/skills/anidoodle/engine/tools/scaffold.mjs ~/art --still bathScene --size 1080x1000
cp docs/specs/assets/say-it-tonight-bath/bathScene.ts ~/art/src/canvas-core/
cd ~/art && npm install && npx playwright-core install chromium
node tools/still.mjs bathScene --frames 0,30,60,90,120 --out out/bath-{frame}.png
```

### Audio

Seven short clips in `public/audio/bath/`: the six lines and "Ügyes vagy!". Playback falls back in
order: recorded clip → the phone's `hu-HU` voice → text with the pronunciation guide. With no audio
at all, *Find it* shows the words from the start.

### Data

`MOMENTS[]` sits in the `// ─── LESSON DATA` section, above `// ─── STYLES`, so
`validate-curriculum.mjs` can still import it.

```js
{ id:"bath-in", title:"Getting into the bath", art:"bath",
  lines:[{ id:"duck", who:"parent", hu:"Itt a kacsa!", pr:"itt o KO-cho", en:"Here's the duck!",
           cue:"They're looking for their favourite toy.",
           spot:{x:.435, y:.465, w:.15, h:.13} },
         { id:"warm", /* … */ accept:["A víz jó meleg!"] }, /* … */ ],
  build:[{ type:"find", line:"duck" }, { type:"make", line:"come", decoy:"víz" }, /* … */ ],
  twist:[{ says:"wont", replies:[{ line:"warm", frame:"curious", next:1 }, /* … */ ] }] }
```

Two keys join the saved stats. `loadStats()` merges over defaults, so **no key bump and no wipe**:

```js
moments: { "bath-in": { runs:1, last:"2026-12-26", tonight:{ line:"duck", at:1798300000000, said:null } } },
lines:   { "bath-in.duck": { box:1, due:"2026-12-27", said:0 } }
```

Lines are saved by id, not by their text, so correcting a translation never loses progress.
Schedule: "Got it" moves a line up a box (1, 3, 7, 16, then 35 days); "Nearly" returns it to
tomorrow. This replaces ADR 0003 for the new format only.

### Hosting and offline

**Stay on GitHub Pages.** The app is static files with no server, which Pages serves free and
deploys automatically. None of the findings above is caused by hosting. The real faults are ours:

- **Offline:** add a small hand-written `sw.js`, no library. It pre-caches the app, font, pictures
  and audio, and picks up a new version the next time the app is opened. It is scoped to
  `/MagyarOtthon/` and deletes only its own caches, because other projects may share the domain.
- **Font:** Nunito currently loads from Google. Bundle it, including the `latin-ext` set for ő and ű.
- **Address:** `tomrook12.github.io/MagyarOtthon` now redirects to `tomrook.co.uk/MagyarOtthon`.
  Saved progress and home-screen icons belong to one address; `tomrook.co.uk` is the permanent one.

Reasons to revisit: progress shared between two phones, spoken-answer scoring, or a conversation
partner (all need a server), or **private family recordings**, since this repo and site are public.
The first step would be adding a small backend, not moving the app.

## Implementation tasks

- [x] Check the seven Hungarian lines with the `hungarian-teacher` skill, extended to cover `MOMENTS[]`
- [x] Draw `bath-curious`, `bath-eyes`, `bath-shampoo`; export all five frames to `public/art/bath/`
- [ ] Create the `hungarian-voice` skill and generate the seven clips with an open-source voice
- [x] Replace the palette in `C`, move the 17 hardcoded colours in, check every existing screen
- [x] Bundle Nunito and remove the Google Fonts link
- [x] Add `MOMENTS[]`, extend `useStats` with `moments` and `lines`, add the schedule helper
- [x] Build the stage: picture, speech bubbles, hotspots, frame changes
- [x] Build steps 1–2 (Scene, Meet)
- [x] Build step 3 (three formats, missed-line return, `accept` lists)
- [x] Build steps 4–6 (Your turn, Twist, Tonight) and the step 0 warm-up
- [x] Rebuild Home; move the old lessons behind "Word practice"
- [x] Add `sw.js` and its registration
- [x] Extend `validate-curriculum.mjs` to check `MOMENTS[]`: ids resolve, every line is met before use, every twist path reaches the end
- [x] Update `CONTEXT.md`, `docs/app-map.md`, `docs/architecture.md` and `docs/conventions.md`
- [x] Add ADRs: image files now that a service worker exists (supersedes 0007); spaced schedule (amends 0003)

## Decisions (Tom, 2026-12-26)

- **Spec approved.** The mid-century look is approved as drawn.
- **Voice:** use an open-source voice, produced by a repeatable skill (`hungarian-voice`), not family
  recordings. Hungarian is checked with the `hungarian-teacher` skill.
- **Address:** `tomrook.co.uk` is permanent.

## Acceptance criteria

- [ ] A first run takes four minutes or less, timed on a phone with someone new to it.
- [ ] With sound off and no Hungarian, *Find it* and *Which one?* cannot be passed by matching text.
- [ ] In 1,000 simulated runs: no two adjacent questions share a format, every line is met before
      it is asked, and every twist path ends.
- [ ] In *Make it*, the tiles for `Jó meleg a víz!` also accept `A víz jó meleg!`.
- [ ] After one online visit, a full lesson runs in aeroplane mode with pictures and audio.
- [ ] Existing v3 progress is intact after the update.
- [ ] Every screen, old and new, meets 4.5:1 text contrast and 44 px targets at 390 px wide.
- [ ] **The one that matters:** after a week, was it opened without a reminder on at least four
      days, and was at least one line said at bath time? If not, change the format before making more.
