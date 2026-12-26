# Spec: Listening to the learner

> **Status:** Draft. Step 0 approved, and approved to publish, 2026-12-26. Steps 1 and 2 not approved
> **Branch:** `claude/awesome-archimedes-9z80lh`

## Goal

Help a parent hear whether they said a line well enough to use it at home, without a wrong "no"
putting them off.

## Background

In "Your turn" the parent says each line from memory, reveals it, and marks themselves "Got it" or
"Nearly". Nothing listens. Tom asked on 2026-12-26 how evaluating the user's speech could work.

Speech scoring was out of scope in both scene specs. "Record yourself and play it back beside the
model" was a nice-to-have in [say-it-tonight-bath](say-it-tonight-bath.md) and was never built.

## What we found

"Evaluating speech" is three different questions. Software is good at one of them.

| Question | Can software answer it here? |
|---|---|
| Which of the scene's four lines was that? | **Mostly.** 92 to 98% right for clear Hungarian, 72 to 95% for a rough stand-in for an English beginner |
| Was it the wrong line? | **Yes.** A wrong line was accepted 0 to 4% of the time |
| Was a word said badly? | **No.** 79 to 100% of near misses passed, with every method |

The trial used all 32 lines, spoken by computer voices. Settings were chosen on four scenes and tested
on the other four. Full tables: [results](assets/speech-evaluation/results.md).

| Method | Right line, clear | Right line, beginner | Right line, noisy | Correct line refused, beginner | Size |
|---|---|---|---|---|---|
| Comparison with the app's own clip, no model | 96% | 72% | 71% | 28% | 0.6 MB |
| Whisper tiny | 97% | 88% | 75% | 12% | 104 MB |
| Whisper base | 92% | 81% | 74% | 20% | 161 MB |
| Whisper small | 94% | 88% | 86% | 12% | 375 MB |
| Whisper turbo | 98% | 95% | 86% | 5% | 1,037 MB |

The whole app is about 3 MB today.

- **A near miss** was one swapped word or one wrong vowel length, for example a short "a" in `kádba`.
  Better recognisers can hide the mistake: Whisper turbo wrote the intended vowel in 5 of 9 cases.
- **Accepting only an exact match** refused 80% of correct attempts even with the largest model.
- **The comparison took silence or noise for speech in 5 of 16 clips.** It needs a loudness check first.

**Not known:** how any of this does with a real person or a phone microphone. No real voice was tested.

### First run on Tom's phone (2026-12-26)

Android, opened from the home screen. Tom stopped after 4 recorded lines of 32.

| Question | Result |
|---|---|
| Recording and playback | Work. The microphone opened in about 0.05 s after the first time |
| App clip after recording | Sounded the same |
| Tom's own recording | Heard, but "quietly". It is about 10 to 20 dB below the clips |
| Best guess | Right for 1 of 4, never sure. Too few to judge, and no better than chance |

**The trial had a gap.** Its recordings held only the words. Tom's lasted 3 to 4.5 s, with pauses and probably
the sound of the taps on the screen. Adding pauses, quiet room noise and tap sounds to the trial recordings:

| Computer voices, held-out scenes | Clear Hungarian | Beginner stand-in |
|---|---|---|
| Words only, as first measured | 96% | 72% |
| With pauses | 93% | 66% |
| With pauses and taps | **31%** | **39%** |
| With pauses and taps, after cutting out the words first | 90% | 58% |

So the comparison as built fails on tap sounds. Cutting out the words first repairs most of it, but beginner
speech still falls well short of the 28 of 32 needed for step 2. Whether taps caused Tom's result is likely,
not proven: the copied figures cannot show it. Script:
[pauses-and-taps](assets/speech-evaluation/pauses-and-taps.mjs) (needs the trial recordings, which were not kept).

**For step 1:** cut out the words and raise the volume before playing the recording back.

### What phones allow

| Fact | How sure |
|---|---|
| Recording and playback work in iPhone and Android browsers | Checked: MDN support data |
| Chrome's private on-device recognition is not on Android, and has no Hungarian | Checked: MDN support data, Chromium source |
| Safari on iPhone has speech recognition (14.5 onwards) | Checked: MDN support data. Hungarian, and use from the home screen: **not confirmed** |
| Ordinary browser recognition sends audio to Apple or Google and needs internet | Search summaries only |
| An iPhone home screen app may ask for the microphone each time, and sound may drop in quality while it is open | Search summaries only |

## Recommendation

Build in steps, and stop at any step that does not work.

**Step 0. Try it on a real phone.** A small test page, for Tom's own voice only. It checks whether the
microphone works from the home screen, whether clips still sound right, and how often the comparison
picks the right line. About five minutes. Recordings stay on the page and vanish when it closes.

**Step 1. Hear yourself.** In "Your turn", an optional record button. The app plays its clip, then you,
one after the other. You still choose "Got it" or "Nearly". Private, offline, no model, and it does not
depend on how step 0 scores, only on the microphone working.

**Step 2. "That sounded like…"** Only if step 0 goes well. The app says which line it heard. It speaks up
when it is sure, and otherwise says nothing. It never blocks, never says "wrong", and never changes the
schedule: you still mark yourself.

**Not recommended: a pronunciation score.** Nothing we can run privately measures it, and a number would
look more certain than it is.

| Rejected for now | Why |
|---|---|
| Whisper in the app | At least 104 MB for a 3 MB app. A tiny version trained on Hungarian exists and could not be tested here |
| Azure pronunciation assessment | Made for this and appears to support Hungarian, but needs internet, an account and a server, and recordings leave the phone |
| Browser speech recognition | Audio leaves the phone, needs internet, Hungarian on iPhone not confirmed |

## Requirements

### Must have
- [ ] Works offline. No recording leaves the phone, and none is saved
- [ ] The microphone opens only after a tap, and closes before any clip plays
- [ ] Without a microphone, or if permission is refused, "Your turn" works exactly as today
- [ ] The parent's own mark decides the schedule
- [ ] No percentage, no "wrong", nothing that stops the lesson

### Out of scope
- Recording children. The button is for the parent
- Scores, or rewards that depend on speech
- Any new dependency

## Design

- `SayCheck` in `// ─── MOMENT PLAYER` gains an optional record button. It uses `getUserMedia` and
  `MediaRecorder`; the recording is held in memory until the next line.
- Step 2 uses `mfcc_dtw.mjs` ([kept here](assets/speech-evaluation/mfcc_dtw.mjs), 228 lines, no
  packages, about 5 ms per attempt on a computer). Its features for the 32 clips are made at build time.
- `noClip` lines are child lines, so every line in "Your turn" has a clip to compare with.

## Implementation tasks

- [x] Step 0: test screen, reached from Settings (`// ─── MIC TEST`, temporary). It is a screen in the app
  and not a separate page, because the service worker answers every page request with the app
- [ ] Decide on steps 1 and 2 from what the phone shows
- [ ] Step 1: record and compare in "Your turn"
- [ ] Step 2: "That sounded like…"
- [ ] ADR, `docs/app-map.md`, `CONTEXT.md` (speech is listed as not in the app)

## Open questions

- Is it right to record the parent only, never the children? *Tom*
- Is "did I say the right line?" useful, or was the hope a judgement of the accent? *Tom*. If it is the
  accent, the honest private answer is step 1, and a paid online service is the only scorer we found.

## Acceptance criteria

- [ ] Step 0: Tom says all 32 lines once. **Go on to step 2 only if** the right line is picked for at
      least 28 of them and a wrong line is named with confidence at most once
- [ ] Step 1: works from the home screen in aeroplane mode, and clips sound the same after recording
- [ ] After a week, Tom still uses the button without being reminded
