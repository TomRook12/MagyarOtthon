# Spec: Which vowel before -t?

> **Status:** Draft
> **Branch:** `claude/fervent-faraday-ot78ye`

## Goal

A pattern step that says why a word takes -t (it is the object of the sentence) and which vowel, if any, comes before it.

## Background

Tom's report on "The thing you want": the course uses about 40 words with -t, but no step explains how to choose the ending.
The first step now names the object in one line. This step teaches the choice, once enough -t words are known to see the pattern.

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
- note: -t marks the object of the sentence: what someone wants, eats or can't find. After s, sz, n, l or r it usually goes straight on. After most other consonants a vowel comes first: o if the word has a, o or u, e if it only has e or i. Learn the odd ones by heart: vajat, könyvet, kenyeret
- pair: szappan > szappant
- pair: kulcs > kulcsot
- pair: kabát > kabátot
- pair: szék > széket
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

### Two small changes later in `3.3.md`

- `the-other-one`: remove `- built: sonkát < sonka + thing-you-want`, which the new step now brings in.
- `this-that-t`: `Ki csinálta ezt?` becomes `Ki csinálta ezt a reggelit? = Who made this breakfast?`, with `also: ezt a reggelit ki csinálta`.
  The new step pushes `reggeli` one step too far from its next use, and this brings it back in time.

## Checks so far, on a scratch copy with these changes

- [x] `course-map.mjs` (once built), `check-lessons.mjs` and the spellchecker pass
- [x] The validator's only complaints are the 7 missing clips and the review not yet recorded
- [x] The idea screen fits on 375 x 620
- [x] Teacher's read, and a second reader (AI) that found 6 of 6 planted mistakes. No line of this step changed. The note did: z came off the
  "straight on" list, because `vizet`, `mézet` and `házat` all take a vowel. The full review is recorded when the step goes into 3.3

## Implementation tasks

- [ ] Tom approves the step and its place
- [ ] Put the map line, the draft and the two changes in
- [ ] Record the `hungarian-teacher` review of 3.3
- [ ] Build, and make 7 clips with `hungarian-voice`
- [ ] Play the step on a phone-sized screen

## Open questions

- Is the rule on the first screen too much at once? *Tom*
