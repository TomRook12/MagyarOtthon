# Spec Index

_Updated: 2026-12-31_

## Current architecture (Track → Band → Lesson)

Specs written against the post-rewrite model. These describe the app as it exists today.

| Spec | Status | Impl tasks | Description | Next action |
|------|--------|-----------|-------------|-------------|
| [bath-time-loop-completion](bath-time-loop-completion.md) | Done | 14/15 | Remedial, Band Review, and the Settings audio toggle — closes the lesson loop | — |
| [bath-time-a2-c1](bath-time-a2-c1.md) | Done | 9/9 | Author Bath Time A2–C1 lessons (ids 5–21); complete the track end-to-end | — |
| [grammar-card-results-screen](grammar-card-results-screen.md) | Done | 5/5 | Grammar card before B1+ quizzes; full results screen with missed-phrase review | — |
| [home-screen-track-detail](home-screen-track-detail.md) | Done | 7/7 | Track-card home screen, Track Detail with band sections, Recommended Next card | — |
| [progression-ladder](progression-ladder.md) | Done | 14/14 | Rebuild Bath Time as a 7-rung ladder with a lexical spine that threads through the whole track | — |
| [rewrite-foundation](rewrite-foundation.md) | Done | 28/28 | New Track/Band/Lesson data model, simplified stats, updated quiz engine, Bath Time A1 content, legacy code removed | — |
| [lesson-progression](lesson-progression.md) | Done | 7/7 | "Next lesson →" button on the results screen after a pass | — |
| [picture-association](picture-association.md) | Done | 14/14 | Inline-SVG icons and a `picture_pick` question type for rung 1–2 vocabulary | — |
| [quiz-repeat-fix](quiz-repeat-fix.md) | Done | 9/9 | Draw phrases without replacement; never repeat a phrase back to back | — |
| [build-stamp](build-stamp.md) | Done | 5/5 | Commit SHA and build date in Settings, so a stale client is diagnosable | — |
| [say-it-tonight-bath](say-it-tonight-bath.md) | In Progress | 15/15 | One illustrated, interactive bath-time scene teaching four lines to say that evening; new palette and offline support | Built; one-week trial at home |
| [say-it-tonight-rollout](say-it-tonight-rollout.md) | In Progress | 7/7 | The same kind of scene for the other seven tracks, plus a Home screen that picks one for the time of day | Build in progress |
| [completion-tracking](completion-tracking.md) | In Progress | 11/11 | A proper finish to each scene, levels for every line, endings to collect, and one progress page | Live; Tom to try it |
| [learning-path](learning-path.md) | In Progress | 9/9 | Five levels, from the sounds to whole sentences, with a word lesson before every scene | Live; Tom to try it |
| [sound-lessons](sound-lessons.md) | In Progress | 7/7 | Five pronunciation lessons before First words, with a sounds page: the Hungarian letters an English reader gets wrong | Live; Tom to try it and listen to the clips |
| [speech-evaluation](speech-evaluation.md) | In Progress | 7/7 | Record yourself in "Your turn", hear it beside the clip, and get at most one hint from our own Hungarian scorer on the phone | Live as a trial; a fluent speaker to check it, then a week of use |
| [report-a-problem](report-a-problem.md) | Done | 7/7 | Report a bug, wrong Hungarian or an idea from inside the app, into Claude Code or GitHub Issues | Replaced by Send in accounts-and-sync; the two links are gone |
| [check-answers](check-answers.md) | In Progress | 6/6 | Hear and change an answer before tapping Check; bigger, centred questions | Built; Tom to merge and try it |
| [scene-art-pool](scene-art-pool.md) | Done | 7/7 | One shared pool of scene props, a guard against missing legs, and a skill for drawing new scenes in the same style | Tom to look at the new pictures on his phone |
| [path-to-b2](path-to-b2.md) | In Progress | 8/8 (part A) | Eight Stages from today's Path to B2 speaking, with threads that build each idea up gradually. Based on the [CEFR assessment](../curriculum/cefr-assessment.md) | Live; a week's trial at home. Fluent speaker check before part B |
| [course-architecture](course-architecture.md) | In Progress | 15/21 | Course map of every word and pattern, shared parts in one place, lesson drafts and the `lesson-builder` skill | Stages 2 and 3 built. Still to do: question types and recipes as shared files |
| [stage-2-asking-and-answering](stage-2-asking-and-answering.md) | In Progress | 5/10 | Part B of the path to B2: the other 41 steps of Stage 2, in four Levels, with Look back and audio downloads by Stage | Built, with Stage 3; Hungarian checked by AI only. Tom to try it |
| [stages-4-to-8-groundwork](stages-4-to-8-groundwork.md) | In Progress | 10/10 | What Stages 4 to 8 share: three tool faults fixed, "Your own words", another adult voice, rule figures by Stage, order of work | Lessons loaded by Stage is live (#96, 2027-01-01) |
| [stage-4-getting-things-done](stage-4-getting-things-done.md) | In Progress | 10/12 | Shop, doctor, school gate, a call to grandma. School gate moves earlier, and four missing patterns are added | Approved and built. Every step played to the end. Clips next |
| [stage-5-why-if-because](stage-5-why-if-because.md) | In Progress | 6/9 | Explain, promise, bargain, comfort: joined sentences | All ten Levels drafted and reviewed. All approved and in the app on the branch. Every step played to the end. Clips next |
| [stage-6-telling-it-properly](stage-6-telling-it-properly.md) | In Progress | 6/9 | Tell a story, pass on what was said, plan a trip | All eleven Levels approved. 1,529 clips made; 315 lines use the phone's voice. Live (#94). All 134 steps played to the end |
| [stage-7-what-i-think](stage-7-what-i-think.md) | In Progress | 5/8 | Give a view on family matters and back it up | All twelve Levels approved. 1,808 clips made; 389 lines use the phone's voice. Live (#95). All 145 steps played to the end |
| [stage-8-holding-my-own](stage-8-holding-my-own.md) | In Progress | 8/12 | Adult conversation at normal speed, and getting round a missing word | All 16 Levels approved and in the app on the branch. Every step played to the end. 2,381 clips made; 680 lines use the phone's voice. Live (#97, 2027-01-02) |
| [scene-art-stages-4-to-8](scene-art-stages-4-to-8.md) | In Progress | 4/9 | Ten new scenes and nine new people for the grown-up conversations, each with a concept picture | All ten scenes drawn and live. Four frames of Grandpa's soup added to `restaurant`, live (#98) |
| [story-pictures-stages-4-to-8](story-pictures-stages-4-to-8.md) | Draft | 1/7 | New pictures for 20 stories whose borrowed scene shows something else | Waits for Tom's yes |
| [word-pictures-stages-2-to-4](word-pictures-stages-2-to-4.md) | In Progress | 6/6 | A picture for each word a child could name, and scenes for mixes and patterns | All drawn: scenes, Stage 2's 51 words, Stage 3's 95 and Stage 4's 114 |
| [bottom-tabs](bottom-tabs.md) | Done | 6/6 | Three tabs along the bottom: Home with four named cards, Lessons with the Path, and a greyed-out third | Tom to merge and try it; translator idea for the third tab needs its own spec |
| [accounts-and-sync](accounts-and-sync.md) | In Progress | 15/19 | Optional sign-in that backs up progress and carries it between phones, with usage and feedback, on Supabase | Sign-in, sync, sending reports and usage sharing built, on in live builds once merged. Privacy notice, Delete my account and Home's backup card built too. Next: merge, then a week with the family |
| [closed-alpha](closed-alpha.md) | Draft | 0/13 | Let 5 to 10 invited families try the app, on its own domain behind an email allowlist, with no accounts or payments | Parked; accounts come first |
| [warm-up-label](warm-up-label.md) | In Progress | 9/9 | Label the due lines before a scene as Practice, with where they come from and what is next; Home's "Practice lesson" becomes "Repeat a lesson" | Built; Tom to merge and try it |
| [phrase-notes](phrase-notes.md) | Done | 6/6 | An optional short note under a Word lesson phrase, for where the Hungarian and English seem to disagree; the first is for `Itt vagy!` | Tom to merge and try it |
| [back-button](back-button.md) | In Progress | 3/3 | The phone's Back button or swipe goes back one screen instead of leaving the app | Built; Tom to merge and try it on his phone |
| [minutes-and-reminder](minutes-and-reminder.md) | In Progress | 11/18 | Minutes studied each day, counted by themselves, a daily goal to aim for, and a notification at a time you choose | Minutes and goal built; Tom to try them. The reminder is still to build |
| [which-vowel-before-t](which-vowel-before-t.md) | In Progress | 5/5 | A pattern step in Level 3.3 on what the object is and which vowel comes before -t | Built; Tom to merge and try it |

All requirements and acceptance criteria on the first six specs above were verified against
`src/App.jsx` on 2026-08-20 and ticked. `npm run build` passes clean.

**Bath Time is a complete vertical slice, rebuilt as a 30-lesson, 7-rung ladder.**
Every behaviour `CONTEXT.md` defines is built: the full lesson loop (grammar card → quiz →
results → remedial), Band Review, Settings, and A1–C1 content that climbs gradually from
bare words to extended speech on a lexical spine (`scripts/curriculum.config.json`),
enforced by `npm run validate:curriculum`.

Two nice-to-haves were specced and deliberately not built, both in
`bath-time-loop-completion`: a "now correct" indicator on the Remedial results screen,
and a decision record for the Band Review trigger point (unnecessary — it was built
exactly as `CONTEXT.md` describes). `progression-ladder` also left two nice-to-haves
unbuilt: a "builds on: …" line in Track Detail, and extra grammar cards at rungs 2–3.

## Test-feedback round 1 (2026-08-21) — all three shipped

Three specs from the first round of real family testing, all implemented, verified and
pushed on `claude/test-feedback-feature-spec-s9pjqd`.

| Spec | Commit | What it changed |
|------|--------|-----------------|
| quiz-repeat-fix | `fa655ac` | `generateQuestions` draws phrases without replacement and never repeats one back to back |
| lesson-progression | `eddbb2d` | `getNextLesson()` and a **Next lesson →** button on the results screen |
| picture-association | `12a88ff` | 22 inline-SVG icons, the `picture_pick` question type, icons replacing English in `match` |

**`quiz-repeat-fix` needed two design passes.** The first implementation followed the spec
verbatim, measured itself, and failed its own acceptance criteria: a forward-only swap pass
could not fix a collision at the last index, and the bag cursor advanced on declined draws,
silently dropping phrases. Both are recorded in that spec's "Why the first design failed"
section — keep it, it is the reason the algorithm looks the way it does. The corrected
design measures 0 adjacent pairs and 0 missing phrases across 400 runs of lesson 3, and 0
adjacency across all 30 lessons.

**Verification went beyond the build.** `lesson-progression` and `picture-association` were
driven in headless Chromium against the real dev server — 17 and 8 assertions respectively,
covering the pass / fail / remedial-pass / band-boundary / track-end / grammar-card paths and
the icon rendering. The browser tooling lives outside the repo, so `package.json` still has
zero production dependencies beyond React.

Two open questions were deliberately left for after a week of real use, both in
`picture-association`: the always-visible Hungarian labels make the picture *available* but
not *required* to answer (a one-condition change flips it to reveal-only), and the command
pictograms for lesson 3 are the weak link — `csitt` in particular reads more like a clock
face than a "shh" gesture. If lesson 3 starts scoring worse than lessons 1–2, the fix is
dropping icons from it rather than redrawing them a third time.

## Next up

All eight scenes are live since 2026-12-26 and now need a week of real use.

- **Gamification:** [completion-tracking](completion-tracking.md) and
  [learning-path](learning-path.md) are being built together on a branch.
  It came from [the hand-off](../handoffs/gamification.md).
- **Speech:** [speech-evaluation](speech-evaluation.md) is built as a trial. It still needs a fluent speaker to check
  its pronunciations and hints.

## Pre-rewrite (historical record)

These specs were completed under the previous phase/lesson architecture, which was
fully removed in `rewrite-foundation` (commit `41436ab`). Their content no longer
exists in `src/App.jsx`. Implementation-task counts reflect what was done at the
time; their requirement and acceptance-criteria checkboxes are deliberately left
unticked, as those features are gone. Retained for history — do not resurrect
without a new spec.

| Spec | Status | Impl tasks | Description |
|------|--------|-----------|-------------|
| [batch-issues-34-37](batch-issues-34-37.md) | Superseded | 7/7 | New Drawing & Counting lessons (43, 44), expanded Bath Time (30), PWA icon |
| [breadth-pass](breadth-pass.md) | Superseded | 7/7 | 18 new vocabulary lessons across phases 1–8 (ids 75–94) |
| [engine-depth](engine-depth.md) | Superseded | 23/23 | Story cards, listening mode, grammar-pattern drill, shadowing, reconstruct quiz, weekly theme |
| [grammar-spine](grammar-spine.md) | Superseded | 9/9 | B1 grammar lessons (ids 45–56) distributed across phases 1–8 |
| [plans-hypotheticals](plans-hypotheticals.md) | Superseded | 8/8 | Phase 11: future plans, conditionals, hopes (ids 69–74) |
| [reasoning-narrative](reasoning-narrative.md) | Superseded | 7/7 | Phases 9–10: reasoning connectors + narrative/storytelling (ids 57–68) |
| [srs-upgrade](srs-upgrade.md) | Superseded | 11/11 | SM-2 spaced repetition scheduler with Review Due mode and Daily Focus integration |

## Status meanings

| Status | Meaning |
|--------|---------|
| Draft | Spec written; not yet approved for implementation |
| Approved | User has signed off; ready to implement |
| In Progress | Implementation underway |
| Done | All implementation tasks complete; verified in app |
| Superseded | Was completed, but the code it describes has since been removed |

## How to keep this up to date

Run `/spec-tracker` (or ask "update specs") at the end of any session where spec files or `src/App.jsx` were modified. The `spec-tracker` skill will recount tasks, fix status headers, and rewrite this file automatically.
