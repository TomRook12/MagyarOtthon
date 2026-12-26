# ADR 0010 — On-Device Speech Scorer

**Status:** Accepted. Amends [ADR 0004](0004-v1-scope-cuts.md): recording and listening to the parent are now in the app.
**Date:** 2026-12-26

## Context

Tom asked for an evaluation of their speech, and for our own scorer when no service was found that handles
Hungarian. The app is offline, has no server, and is used near children.

## Decision

- The scorer runs on the phone. Recordings are held in memory for one line, and are never saved or sent.
- The sound model is the Hungarian CV acoustic model v2.0.0 (Vox Communis, CC0), packed to 4.8 MB.
- It is three parts: `scorer.mjs` measures, `limits.json` holds what is normal for each sound of each line, and
  `judge.mjs` picks at most one thing to say.
- A kind of mistake is mentioned only if at least half were caught in a test on an unseen voice, with undeserved
  hints on at most 1 in 10 good recordings.
- The parent's own "Got it" or "Nearly" is the only thing that changes the schedule.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Google's recogniser in Chrome | Voice leaves the phone, needs internet, hides the learner's mistakes |
| Whisper in the app | 104 MB or more, and accepted 9 of 10 near misses |
| Comparing with the clip, no model | Fails when a tap or a pause is in the recording |

## Consequences

- The app's download grows from about 3 MB to about 8 MB. It is fetched once, in the background.
- **A new or changed parent line needs an entry in `lexicon.json` and in `limits.json`**, or the coach says nothing
  useful about it. How to make them: `docs/specs/assets/speech-evaluation/scorer/`.
- "Nothing to point out" is not praise. Several kinds of mistake cannot be heard by it.
- It has only been measured on computer voices.
