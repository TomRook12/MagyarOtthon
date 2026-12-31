# Spec: Which vowel before -t?

> **Status:** In Progress
> **Branch:** `claude/fervent-faraday-ot78ye`

## Goal

A pattern step that says why a word takes -t (it is the object of the sentence) and which vowel, if any, comes before it.

## Background

Tom's report on "The thing you want": the course uses about 40 words with -t, but no step explains how to choose the ending.
Tom wants each idea covered somewhere, not all at once. So the first step stays short, with only its grammar fixed, and the detail is spread over Level 3.3:

| Where | What it says |
|---|---|
| 2.1 "The thing you want" | The thing you want takes a -t; sometimes a vowel slips in; -a becomes -á |
| 3.3 "Which vowel before -t?" (new) | -t marks the object. The vowel is usually o or e |
| 3.3 "The other one" (a note on the mix) | When -t goes straight on; -a and -e become -á and -é |

## Design

**Where:** Level 3.3, second step, straight after "For breakfast". That step brings in `mézet`, `lekvárt`, `tojást`, `reggelit`
and `vajat`, and the next one, "One, or the one", depends on knowing what the object is. Level 3.3 goes from 11 steps to 12.

**Not taught here:** -ö- (`gyümölcsöt`), because no word that needs it is known before `gyümölcs` in Stage 4. One line there can add it.

**No new code:** it is an ordinary pattern step. The missing-word questions offer other forms of the same word (`kabátot`, `kabátod`, `kabátom`).
They do not offer a wrong vowel (`kabátet`), because the app never shows a form that does not exist.

### Course map (`stage-3.md`, above `p a-or-the`)

```
- p which-vowel | Which vowel before -t? | Kérsz egy kabátot?=Do you want a coat?
```

### Draft (`3.3.md`, above `## p a-or-the`)

```
## p which-vowel | Which vowel before -t? | table
- sub: Straight on, or an o or e first
- note: -t marks the object of the sentence: what someone wants, eats or can't find. When a vowel comes first, it's usually o in words with a, o or u, and e in words with only e or i
- pair: kulcs > kulcsot
- pair: kabát > kabátot
- pair: szék > széket
- pair: szappan > szappant
- built: szappant < szappan + thing-you-want
- built: kulcsot < kulcs + thing-you-want
- built: kabátot < kabát + thing-you-want
- built: széket < szék + thing-you-want
- built: kávét < kávé + thing-you-want
- built: sonkát < sonka + thing-you-want
- say: Nem találom a kulcsot! = I can't find the key!
- also: a kulcsot nem találom
- ask: Hideg van, kérsz egy kabátot? = It's cold, do you want a coat?
- also: kérsz egy kabátot hideg van
- say: Kérek még egy széket, itt a barátom! = I'd like another chair, my friend's here!
- also: itt a barátom kérek még egy széket
- ask: Miért ettél szappant? = Why did you eat soap?
- say: Anya kávét kér, apa sonkát! = Mum wants coffee, Dad wants ham!
- also: apa sonkát kér anya kávét
- ask: Ki kér tojást, és ki kér lekvárt? = Who wants egg, and who wants jam?
- also: ki kér lekvárt és ki kér tojást
```

### Three small changes later in `3.3.md`

- `the-other-one`: add `- note: When does -t go straight on? After a vowel, and usually after s, sz, n, l or r: reggelit, tojást. If the word ends in a or e, that becomes á or é first: sonka, sonkát`.
- `the-other-one`: remove `- built: sonkát < sonka + thing-you-want`, which the new step now brings in.
- `this-that-t`: `Ki csinálta ezt?` becomes `Ki csinálta ezt a reggelit? = Who made this breakfast?`, with `also: ezt a reggelit ki csinálta`.
  The new step pushes `reggeli` one step too far from its next use, and this brings it back in time.

## Checks on the draft, before it was built

- [x] `course-map.mjs` (once built), `check-lessons.mjs` and the spellchecker pass
- [x] The validator's only complaints are the 7 missing clips and the review not yet recorded
- [x] The idea screen fits on 375 x 620
- [x] Teacher's read, and a second reader (AI) that found 6 of 6 planted mistakes. No line of this step changed. The note did: z came off the
  "straight on" list, because `vizet`, `mézet` and `házat` all take a vowel. The full review is recorded when the step goes into 3.3

## Implementation tasks

- [x] Tom approves the step and its place, with simpler notes (2026-12-31)
- [x] Put the map line, the draft and the three changes in
- [x] Record the `hungarian-teacher` review of 3.3
- [x] Build, and make 7 clips with `hungarian-voice`: 5 made; `Miért ettél szappant?` and `Ki kér tojást, és ki kér lekvárt?` failed 24 tries each, so they
  are in `no-clip.txt` and use the phone's voice
- [x] Play the step on a phone-sized screen

## Open questions

- None. Tom found the first draft of the note too long, and it was cut and split.
