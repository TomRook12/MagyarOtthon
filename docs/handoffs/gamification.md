# Hand-off: gamification

_Written 2026-12-26 for an agent starting without any earlier conversation._

## Your job

Tom asked for "an agent to work on gamification". Nothing about its shape has been decided. Your
first result is a **spec for approval**, not code.

1. Read this file, `CLAUDE.md`, `CONTEXT.md`, `docs/app-map.md` and the two specs
   [say-it-tonight-bath](../specs/say-it-tonight-bath.md) and
   [say-it-tonight-rollout](../specs/say-it-tonight-rollout.md).
2. Play two scenes yourself in a phone-sized browser, one with wrong answers.
3. Bring Tom two or three directions with a recommendation and a picture or mock-up of each.
4. Write the chosen one as `docs/specs/<name>.md` from `_template.md`. Build only after approval.

## The problem to solve

Tom's words on the app before this redesign: "I am struggling to open it at the moment and it isn't
holding my attention."

- **Opening it** is the first half: a reason to come back on an ordinary Tuesday.
- **Staying with it** is the second half. The new scenes were built for this, and Tom's verdict on the
  first one was "I actually really like it". Whether they last has not been tested.

The app's purpose is Hungarian **said out loud at home**, between a parent, their children and their
partner. Minutes in the app are not the goal. The measure already agreed for Bath Time: after a week,
was it opened without a reminder on at least four days, and was at least one line said for real?

## What is live today

At `tomrook.co.uk/MagyarOtthon`, since 2026-12-26: eight illustrated scenes, each about four minutes,
each teaching four lines. Steps: warm-up (lines due today), Scene, Meet, Build, Your turn, Twist,
Tonight.

Things that already act like a game or a reward, so build on them before adding new ones:

| Already there | Where |
|---|---|
| The child answers back, and each reply gets its own picture and joke | Twist, `MOMENTS[].twist` |
| Pick one line to say for real; next visit asks "I said it" or "Not yet" | Tonight, `finishMoment`, `answerTonight` |
| "said at home" mark on a scene, and a total under the grid | `saidAtHome`, `countSaid`, `HomeScreen` |
| Lines come back after 1, 3, 7, 16 and 35 days | `scheduleLine`, `getDueLines`, ADR 0009 |
| Home suggests a scene for the time of day | `suggestMoment` |

## What the saved data can and cannot support

Shape in `docs/app-map.md`, section D. The key is `magyar-otthon-stats-v3` and must not change; new
keys merge over the defaults in `loadStats`.

| Known now | Not recorded |
|---|---|
| Times each scene was finished, and the date of the last time only | Which days the app was used |
| Times each line was said at home | **When** it was said, or who said it |
| Each line's box (0 to 5) and due date | History: boxes are overwritten |
| One Tonight line per scene | A Tonight line replaced before it was answered is lost |

So a streak, a calendar or "this week" needs a new saved field, and it starts empty for a family that
already has progress. A collection built on `said` or `box` can count what they have already done.
Progress lives on one phone: no accounts, no server. Clearing the browser's data clears it.

## Earlier decisions you will touch

- Streaks, points and daily goals existed once and were cut (ADR 0004). Both scene specs list them as
  out of scope, and `CONTEXT.md` ("v1 Scope") says the same.
- The scenes have **no percentage, pass mark, remedial or lock**. That was a requirement Tom approved.

These were scope limits for those pieces of work. Tom's new request reopens the subject, but not
silently: say in the spec which ones you would change and why, and record it in a new ADR if approved.

## Directions worth exploring

Suggestions from the agent that built the scenes. Tom has not seen or approved them.

1. **Reward the real thing.** Something visible grows when a line is said at home: a house that fills
   with the objects from the scenes (duck, sock, teddy, ball). Uses `said`, needs no new history, and
   rewards the purpose of the app. My recommendation as the starting point.
2. **Play it with the child.** The child is in the room, and the app treats them only as a cartoon.
   Hide and seek for real, a card to find an object, a turn each. Most different from other apps, and
   the hardest to test.
3. **More surprise in the scenes.** Rare endings, a cat that turns up in other rooms, new twists on
   the third visit. Helps the second half of the problem. Costs new pictures and voice clips.
4. **A gentle rhythm.** "Days this week" that never resets to zero. A classic streak punishes one bad
   evening, and a parent has many. Needs a new saved field.

Questions only Tom can answer: is this for the parent, the children, or both together? Would they
enjoy competing with their partner on one shared phone? Which app has held their attention before?

## Risks

- **Tapping "I said it" without saying it.** The app cannot check. A reward with a big number invites
  it; a reward that is only fun if true does not.
- **Rewarding time in the app** instead of Hungarian at home.
- **Guilt.** Anything that shows what was missed gives a reason not to open the app.
- **The trial.** The eight scenes went live on 2026-12-26 and have had no real use yet. If the game is
  added in the first week, nobody can tell which change helped. The spec can be written meanwhile.

## Fixed points

- `src/App.jsx` stays one file. No new dependency without asking. Colours only from `C`, inline styles,
  44 px targets, 4.5:1 text contrast, works offline, works at 375 x 620 without scrolling in a scene.
- Honour `prefers-reduced-motion` in anything that moves.
- Pictures: read `art/README.md`. Use the shared characters in `art/cast.ts`, export WebP, and look at
  every picture at phone size. The child is always clothed, and changing clothes is never shown.
- Hungarian text goes through the `hungarian-teacher` skill, and clips through `hungarian-voice`.
  Nobody has listened to the current clips, and no fluent speaker has read the lines.
- `npm run validate:curriculum` and `npm run build` must pass. Rules M1 to M18 cover the scenes.
- **Pushing to `main` publishes the app.** Tom's permission to publish covered the eight scenes only.
  Ask again. Open a pull request only if asked.

## How Tom likes to work

- Sub-agents in parallel, with the main conversation kept free.
- The cheapest model that does the job: Haiku, then Sonnet, then Opus. Low reasoning first.
- Keep a log of the jobs. If too many fail, raise the reasoning level first, then the model. I read
  Tom's "85%" as the success rate to hold.
- What we saw: Haiku at medium was fine for contained code, research and voice clips. Drawings, and
  anything with many rules at once, needed Haiku at high plus corrections. Give drawing jobs an exact
  layout with coordinates.
- Have someone who did not build it test it. In the last round the testers found more than a dozen real faults,
  several made by the coordinating agent.

## Testing

There is no test suite in the repo beyond the validator. The browser scripts used for the scenes were
temporary and are gone. Playwright was available in the cloud session without being added to the
project. Cover at least: every scene with right and wrong answers at 375 x 620 and 390 x 760, offline
after one visit, and an update from the live version with saved progress still there.

## Also in progress

- **Speech:** scoping whether the app could listen to the learner, in
  [speech-evaluation](../specs/speech-evaluation.md) (draft). Do not make a reward depend on it:
  the trial shows software cannot tell whether a word was said well.
- **Known fault:** the browser's Back button in the middle of a scene leaves the app and loses that run.
- Open issue #56 asks for levels so that not everything is offered at once. Read it before proposing
  locks or levels; it was written about the old lessons.
