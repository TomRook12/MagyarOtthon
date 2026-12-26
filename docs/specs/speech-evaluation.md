# Spec: Listening to the learner

> **Status:** In progress. Scorer approved, built and passed its tests on 2026-12-26. Approved to go live once the app checks pass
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
speech still falls well short of the 28 of 32 first set as the bar. Whether taps caused Tom's result is likely,
not proven: the copied figures cannot show it. Script:
[pauses-and-taps](assets/speech-evaluation/pauses-and-taps.mjs) (needs the trial recordings, which were not kept).

**For playback:** cut out the words and raise the volume before playing the recording back.

### What phones allow

| Fact | How sure |
|---|---|
| Recording and playback work in iPhone and Android browsers | Checked: MDN support data |
| Chrome's private on-device recognition is not on Android, and has no Hungarian | Checked: MDN support data, Chromium source |
| Safari on iPhone has speech recognition (14.5 onwards) | Checked: MDN support data. Hungarian, and use from the home screen: **not confirmed** |
| Ordinary browser recognition sends audio to Apple or Google and needs internet | Search summaries only |
| An iPhone home screen app may ask for the microphone each time, and sound may drop in quality while it is open | Search summaries only |

## Decision: our own scorer, on the phone

No service was found that scores Hungarian, so we build one. It replaces the Google word check as layer 2 if it
measures well, and then nothing leaves the phone.

- **Model:** Hungarian CV acoustic model v2.0.0 (Vox Communis, distributed by Montreal Forced Aligner). Licence
  CC-0, about 11 MB zipped. Trained on real Hungarian speakers. Long and short sounds are separate in it.
- **Method:** line up the recording with the sounds of the line, then ask for each sound whether a likely mistake
  (`á` said as `a`, `gy` as `d`, `ö` as `e`) fits better. Plain JavaScript, no dependency, no server.
- **Before it goes in the app:** measured on recordings with known mistakes, with pauses, taps and room noise.
  Settings are chosen on one part and tested on scenes and voices kept apart. Then tried on Tom's own voice.
- **It speaks up only where it is reliable.** A kind of mistake it cannot tell apart is not mentioned.

### What counts as a pass

Set on 2026-12-26, before any result was known. Measured on the scenes and voices kept apart, with pauses, taps
and room noise.

| Check | Bar |
|---|---|
| A good recording gets a hint it did not deserve | At most 1 in 10 |
| A kind of mistake is included in the app | Only if at least half of those mistakes are caught, within the bar above |
| A wrong line or a missing word is noticed | At least 8 in 10 |
| Silence, noise or taps are scored as speech | At most 1 in 20 |
| At least one kind of vowel mistake qualifies | Otherwise there is no scorer to publish |
| The app: offline, nothing sent, progress unchanged, scenes play to the end | All |

If the scorer misses the bar it stays out, and "Hear yourself" goes live without it.

### Results (2026-12-26)

| Check | Bar | Test 1 | Test 2 |
|---|---|---|---|
| Undeserved hint on a good recording | ≤ 10% | **17%, failed** | 6.3% (12 of 192) |
| Any complaint about a good recording | none set | 22% | 8.3% (16 of 192) |
| Wrong line noticed | ≥ 80% | 94% | 93% (78 of 84) |
| Missing word noticed | ≥ 80% | 84% | 86% (55 of 64) |
| Noise scored as speech | ≤ 5% | 4% | 0% (0 of 40) |

**Test 1** used the four scenes kept apart, with one limit per kind of mistake. It failed, because the same sound
behaves differently from line to line. **Change:** each sound in each line now has its own limit, taken from 1,452
good recordings. The app only ever scores these lines. **Test 2** used new recordings of all 32 lines in the voice
`imre`, which took no part in setting the limits, and was run once with everything fixed first.

| Mistake | Caught in test 2 | In the app |
|---|---|---|
| `á` said as `a` | 7 of 11 | Yes |
| `e` said as `é` | 28 of 44 | Yes |
| `é` said as `e` | 5 of 7 | Yes |
| `s` ("sh") said as "s" | 5 of 5 | Yes |
| `sz` ("s") said as "sh" | 7 of 8 | Yes |
| `cs` ("ch") said as "ts" | 3 of 4 | Yes |
| `ő` said as `o` | 2 of 2 | Yes |
| `ö` said as `o` | 3 of 4 | No, switched off afterwards, see below |
| `gy` said as `d` or `g` | 5 of 27 | No |
| `ü` said as `i` or `u` | 0 of 16 | No |
| `ö`, `ő` said as `e` | 0 of 6 | No |
| Double consonants, `o` and `ó`, `i` and `í`, a sound left out | Weak while setting up | No |

Whenever it pointed at the right sound, it also named the right mistake (60 of 60).

**Changed after test 2.** Test 2 gave repeated undeserved hints on two words: `e` in the first word of
`homework.sit` (3) and `ö` in the second word of `dress-up.come` (3). Those four positions were then switched off.
Run again on the same recordings, undeserved hints are 3.1%, `e` said as `é` is 26 of 44, and `ö` said as `o` is
no longer heard at all. **That is not a fair test**, because the change was chosen from those recordings: the figure to quote is
6.3%. The change can only remove hints, never add one.
One more position was removed later: `aztán` is written with z but said with s, so there was no letter to point at.

**Limits of these figures.** Three computer voices, no real person. Some kinds have only 4 to 8 test cases. `ø>ɛ`,
`gy` and the others marked No are missed silently: "Nothing to point out" does not mean the line was right. How
often it is wrong about Tom's voice is not known, so the app calls it a trial.

## Earlier recommendation, not built

A word check with Google's recogniser in Chrome was recommended first. Tom asked for our own scorer instead. The word
check needs internet, sends the voice to Google, and hides the learner's mistakes, because recognisers write the word
they expect.

| Also rejected | Why |
|---|---|
| Azure pronunciation assessment | The list of 33 languages seen in search results does not include Hungarian. The page itself could not be opened |
| Other scoring services | None found that states Hungarian support |
| Whisper in the app | At least 104 MB for a 3 MB app |
| The no-model comparison | Fails on tap sounds, and too weak for beginners even when repaired |

## Requirements

- [x] Recording, playback and hints work offline. Recordings never leave the phone and are never saved
- [x] With no permission, no recorder or no scorer, "Your turn" still works
- [x] The microphone opens only after a tap, and closes before anything plays
- [x] The parent's own mark decides the schedule. Saved progress is unchanged
- [x] At most one hint. No percentage, no "wrong", nothing that stops the lesson
- [x] The screen says it is a trial and can be mistaken. A switch in Settings turns it off

**Out of scope:** recording children, rewards that depend on speech, any new dependency or paid service.

## Implementation tasks

- [x] Step 0: test screen in Settings, and Tom's results from the phone
- [x] Scorer from open source tools, measured twice (see Results)
- [x] "Record yourself" in `SayCheck`; the `MIC TEST` section, its card and its route removed
- [x] One hint at a time, with the letter marked, and the switch in Settings
- [x] ADR 0011, decision record, `docs/app-map.md`, `CONTEXT.md`
- [x] Independent test of the app. It found that an unanswered microphone question blocked the lesson, and that
  Report left the microphone open. Both fixed and tested again
- [x] Published 2026-12-26

## Still to do by people

- A fluent speaker checks the pronunciations in `src/speech/lexicon.json` and the wording of the hints
- Tom uses it for a week. If it often objects to lines a Hungarian speaker finds fine, raise the limits or remove it

## Acceptance criteria

- [x] The app checks in "What counts as a pass" succeed
- [ ] On Tom's phone, from the home screen and in aeroplane mode: records, plays both, and clips sound as before
- [ ] After a week, Tom still uses the button without being reminded
