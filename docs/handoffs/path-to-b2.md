# Hand-off: the path to B2

_Written 2026-12-29 for an agent starting without any earlier conversation. Next piece of work: the rest of Stage 2._

## Your job

Write the **spec for part B, the rest of Stage 2**, and bring it to Tom for approval. Do not build it yet.

1. Read, in this order: `CLAUDE.md`, [the plan](../specs/path-to-b2.md), [the CEFR assessment](../curriculum/cefr-assessment.md),
   `CONTEXT.md`, `docs/app-map.md`, [ADR 0012](../adr/0012-stages-threads-and-review.md) and `src/content/stage-2.mjs`.
2. Play the Level "Do you want some more?" yourself in a phone-sized browser, once with wrong answers.
3. Ask Tom how the week's trial went (see "Waiting on people"). The spec can be drafted before the answer, but the
   answer should be able to change it.
4. Write `docs/specs/stage-2-asking-and-answering.md` from `_template.md`: every Level and step, in a table like section 6
   of the plan, showing what is new in each step. Say in it that the Hungarian is a draft until a fluent speaker has read it.

## Where we are

Tom's goal: take a parent to B2 **speaking**, through lines a family really says, without rushing. Every idea is met simply
and then built on (`még`, then `Egyél még!`, then `Kérsz még levest?`). B2 is a yardstick, not a syllabus.

| Stage | Roughly | Steps planned | Built |
|---|---|---|---|
| 1 First words | into A1 | 26 | 26 |
| **2 Asking and answering** | A1 done | 50 | **9** |
| 3 Our day | A2 begun | 70 | 0 |
| 4 Getting things done | A2 done | 80 | 0 |
| 5 Why, if and because | B1 begun | 100 | 0 |
| 6 Telling it properly | B1 done | 110 | 0 |
| 7 What I think | towards B2 | 120 | 0 |
| 8 Holding my own | B2 speaking | 140 | 0 |

That is 35 of 696 steps, about 5%. A learner who finishes today's app is **still inside A1**. The step counts are planning
figures, and the plan itself says that B2 also needs a lot of Hungarian spoken at home, outside the app.

### What the nine new steps are for

They are the first Level of Stage 2. They fix the biggest gap the assessment found: in Stage 1 the parent mostly gives
orders and says "here's the…". Now they offer, answer, refuse and choose.

| Built now | What it leads to |
|---|---|
| `kérsz` beside `kérek` | I and you forms of other verbs, then the whole present tense |
| Object -t (`sajtot`, `tejet`) | most Hungarian sentences with an object; `a`/`egy` and the two verb endings in Stage 3 |
| `még` against `meg` | `még nem` in Stage 3, finished actions, then `még mindig` in Stage 8 |
| `vagy` meaning "or" | choices, bargaining in Stage 5 |
| The child answers and you reply (Chat) | real conversation, the skill B2 is measured on |
| Listening to a short Story | retelling from Stage 3, telling your own in Stage 6 |

The Level was also the test of the machinery that every later Stage uses: pattern lessons, Mix, Chat, Story, sentence
review with 90- and 180-day gaps, and build rules T1 to T10.

## What is left in Stage 2

About 41 steps. New ideas from the plan, in order: `mi`/`ki`/`mikor`/`hány`/`miért`; numbers and time; more I/you verbs;
`van`/`nincs` as "I have / I don't have"; my/your opened up from fixed words into a pattern; in/on; plurals; `ne`.
Then a **Look back** at the end of the Stage (not built yet), and audio downloads by Stage.

Points the spec has to settle:

- **Words.** The plan wants about 200 known words by the end of Stage 2, from about 60 after Stage 1. The first Level
  added five (`alma`, `tej`, `sajt`, `kenyér`, `vagy`). The other 41 steps would need about 130, at most 7 in a word lesson, so
  roughly half of them would be word lessons. Either plan for that or propose a lower figure. Don't raise the limit of 7.
- **Bringing words back.** Rules T3 and T4 want each new item in 8 steps, 3 sentences and 2 topics by the end of the next
  Stage. That is hard to add afterwards, so plan the reuse with the words.
- **Shape-changing words** (`kenyeret`, `vizet`) get their own small step later. Do not slip them in.
- **Topics.** Child in the room, and the bath, dinner and bedtime again.
- **Approve and build in pieces**, a Level or two at a time, as Tom did with part A.

Part C (Stages 3 to 8) gets one spec each, written when the Stage before is in use.

## Waiting on people

| What | Who | When |
|---|---|---|
| The week's trial, begun 2026-12-28: app opened on four days without a reminder, and one new line said at home | Tom | before part B is built |
| Read the Stage 2 Hungarian, and listen to the clips | Tom's partner, a fluent speaker | before part B is built |
| How old are the children? | Tom | before Stage 3 |
| Is one parent learning, or both? | Tom | before Stage 5 |

**No person has checked the Stage 2 Hungarian or listened to its clips.** Ask for these first, because the speech
recogniser did not hear them as written:

- `public/audio/s2/c-offer.mp3` and `t-5.mp3`
- `public/audio/dress/where.mp3` and `words/zoknid.mp3` (changed in another session on 2026-12-28, already live)

## How to build a step

- Content is data in `src/content/stage-2.mjs`. Shapes are in `docs/app-map.md`. Screens and logic stay in `src/App.jsx`.
- `npm run build` runs the content rules first and fails if one is broken. **When a rule fails, fix the lesson, not the rule.**
- A sentence's patterns are found by spelling (the `find` rule on each pattern), not by a label.
- Never renumber or reuse ids: saved progress depends on them. `STORAGE_KEY` stays `magyar-otthon-stats-v3`.
- Hungarian goes through the `hungarian-teacher` skill, clips through `hungarian-voice` (`--stage s2`). The voices and
  recogniser are not in the repo and must be downloaded again; the skill says how. Do not run `--words` over the whole
  words folder.
- `ETY-ser` and `chugd` in the pronunciation guides are deliberate. A reviewer will call them mistakes.

**Testing.** The repo has the content rules and no other tests. The browser scripts used for part A were temporary and are gone.
Cover at least: every new step with right and wrong answers at 375 x 620 and 390 x 760, leaving half-way, Report half-way,
offline, and old saved progress still there.

## How Tom likes to work

- Spec first, then approval, then build. Plain, short replies. Tom is often on a phone.
- Sub-agents in parallel, with the main conversation kept free. The cheapest model that passes at least 85% of the time;
  raise the reasoning first, then the model. Compare **cost, not token counts**.
- Use the `agent-job-log` skill before handing out work and after it finishes. It holds what worked in part A.
- Check a reviewer as well as the work: one language review was wrong until it was tested with planted mistakes.
- **Pushing to `main` publishes the app.** Ask each time. Open a pull request only if asked.
- The repo is public. No personal details in it.

## Also open

- [gamification](gamification.md) is a separate hand-off. It should not change the app during the trial week.
- Issues #41, #42 and #57 are translation reports, and #28 and #30 are about repetition. Check whether each still applies before acting: the lessons have changed since.
