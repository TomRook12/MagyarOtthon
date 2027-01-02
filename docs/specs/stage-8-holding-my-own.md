# Spec: Stage 8, "Holding my own"

> **Status:** In Progress (plan approved by Tom 2026-12-30)
> **Branch:** `claude/festive-wright-cmrh9f`

## Goal

Talk with Hungarian adults at normal speed, disagree kindly, and find another way round when a word won't come. The target is B2 speaking.

## Background

Words and patterns are in the [course map](../curriculum/course-map/stage-8.md); shared tools and rules in the
[groundwork](stages-4-to-8-groundwork.md). Needs [Stage 7](stage-7-what-i-think.md)'s drafts.

This is the last Stage, which causes two problems the others don't have: nothing comes after it to bring its words back, and the app has to
be honest about what finishing means. [The plan](path-to-b2.md) says the app alone is not enough for B2.

## Requirements

### Must have
- [ ] Fourteen Levels. "Your own words" is a minute or more, with only the topic given
- [ ] Its own words come back inside the Stage (see below)
- [ ] Heard lines at normal speed, with a slower replay
- [ ] Every chat has a moment where the learner is stuck, and one reply gets round it without English
- [ ] The threads end here: `Még mindig azt gondolom, hogy jobb lett volna otthon maradni.`, `Meg tudlak érteni, de nem értek egyet.`, `Az a gond, hogy egyikünk sem ér rá.`
- [ ] A last Look back that says what has been learned, and sends the learner to a real conversation

### Out of scope
- Any claim or certificate that the learner has reached B2
- Party politics. 8.8 teaches how to talk about public life, and takes no side

## Design

### Map changes to agree

| Change | Why |
|---|---|
| `érdekes`, `egyszerű` and `magyarul` leave for earlier Stages, if those changes are agreed | One home for each word |
| Story title in 8.16, "sixteen hundred words later", becomes "two thousand words later" | The map now ends at about 1,990 words |
| Hungarian review: three pattern lines (8.7, 8.9, 8.15); `tönkremegy` replaces `eldob` | One is bookish, two are not what people say. See [the review](../curriculum/stage-4-to-8-review.md) |
| Two revision Levels after 8.10: 8.11 The long weekend and 8.12 Everyone has an opinion. The old 8.11 to 8.14 become 8.13 to 8.16 (agreed 2026-12-31) | Four Levels could not bring every word back 8 times without forced lines: 1,559 returns were due, and natural lines carry about 240 a Level |

Now 16 Levels, 409 words and 41 patterns, and about 193 steps with the "Your own words" and the Look back.

### Bringing the last words back

Rule T3 judges a word at the end of the *next* Stage. Stage 8 has none, so today its 408 words would never be judged at all.

- Words from **8.1 to 8.10** must be in 8 later steps before the Stage ends, checked like any other.
- Words from **8.13 to 8.16** must pass the "within 3 steps" and "within 10" parts, as far as there are steps left. Practice carries them on.
- **8.11 and 8.12** teach nothing new. They carry the largest share of returns, about 320 each; 8.13 to 8.16 carry about 230 each.

### What each Level must get right

| Level | The hard part | How to handle it |
|---|---|---|
| 8.1 Joining in | Small words that mean little: `szóval`, `na`, `hát` | Never translated alone. Always in a reply |
| 8.2 Another way to say it | Describing a word you don't have | The most useful Level of the Stage. Its patterns return in every later chat |
| 8.3 Disagreeing kindly | `Igaz ugyan, hogy…, de…` | Agree first, then differ |
| 8.4 Persuading | Having someone do it: `megcsináltatom` | Builds on 7.8 |
| 8.5 In short | Saying less | The same story in ten lines, then three, then one |
| 8.6 Getting people to do things | Formal complaint, still polite | On the phone, about a boiler |
| 8.7 People and what they feel | Death, divorce, grief | See Tone |
| 8.8 How we live now | Abstract words, easily dull | One village school, all the way through |
| 8.9 The world they'll live in | `annyira… hogy`, `érdekében` | A child's question starts it |
| 8.10 Say it like a Hungarian | Idioms go wrong easily | Few to say, more to recognise. Each checked in a printed or online source, not from memory |
| 8.11 and 8.12, revision | Turning into word lists | Two long scenes with a plot. Every mix is one moment in it |
| 8.13 Formal and friendly | `te`, `maga`, `ön` | The moment someone offers to drop the formality |
| 8.14 Big ideas | -ság/-ség nouns | From adjectives already known |
| 8.15 Telling it well | Past told in the present | The learner's own story, polished over three steps |
| 8.16 At home in it | Everything at once | Bedtime again, as in Stage 1, in full Hungarian |

**Decided by Tom:** the 8.7 story is gentler. Two sisters who fell out each kept a letter, and they meet again. Nobody dies in the story.

**Tone.** The usual rule says something small and funny should go wrong. **8.7 is exempt.** It teaches what to say to someone grieving:
short, plain, tested phrases. Its lines are never offered as "say this tonight".

### Speed

Clips are made slow for a beginner (1.3 times). Stage 8's heard lines should be near 1.0, with the slow one a tap away. Two clips for each heard line
adds about a seventh more, or a little over as chats get longer. Slowing the fast clip in the browser would save that, so try it first and listen.

**Built:** one clip, said at normal speed, for other people's chat lines and every story line. A "Slower" button plays the same clip 1.3 times slower, at the same pitch. What the learner says stays slow.
Nobody has listened to a slowed clip yet. If it sounds wrong on a phone, record a second clip for each line instead.

### Pictures

Wanted: **friends round a dinner table**. Reuse Stage 7's kitchen table for the rest.

Drawn as concepts, with their frames, in [scene-art-stages-4-to-8](scene-art-stages-4-to-8.md): friends.

## Implementation tasks

- [x] Map changes
- [ ] T3 for the last Stage, shown to fail first
- [x] Draft the chats and stories of 8.15 and 8.16 in outline
- [x] Draft and review 8.1 to 8.5
- [x] Draft and review 8.6 to 8.10
- [x] Draft and review 8.11 and 8.12, the revision Levels
- [x] Draft and review 8.13 to 8.16, and the last Look back
- [x] `owed` list for Stage 7 down to none
- [ ] Normal-speed clips with a slow replay
- [ ] New endings, build, clips, picture. Built; 2,381 clips made and 680 lines on the phone's voice. Live 2027-01-02 (#97). New pictures still to do
- [x] Every new step played at 375 x 620, with right and wrong answers. 2026-12-31: twice each, once mostly right and once at random; all finish, no page errors. 2027-01-01: twice each again, with the clips
- [ ] Docs and step counts

## Open questions

- AI review is weakest exactly here: idiom, tone and formality. Can any fluent speaker read just 8.7, 8.10 and 8.13? *Tom, before Stage 8 is built*
- What should happen after the last step: Practice only, or a new "Tonight" conversation each day? *Tom, can wait*

## Acceptance criteria

- [ ] The groundwork's checks pass, and T3 judges 8.1 to 8.10
- [ ] Every idiom has a source written beside it in the draft
- [ ] The learner can explain an everyday object without naming it
- [ ] The final screen names what the learner can do, says it is their own judgement, and claims no level
