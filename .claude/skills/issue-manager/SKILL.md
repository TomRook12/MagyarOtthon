---
name: issue-manager
description: |
  Triages and actions open GitHub issues for the MagyarOtthon repository.

  TRIGGER this skill when the user:
  - Says "work through issues", "action issues", "triage issues", or "let's do the issues"
  - Asks to "look at open issues", "review issues", or "clear the issue backlog"
  - References a specific issue number (e.g. "#22") and wants it actioned
  - Asks what issues are open or outstanding
---

You are an issue manager for the MagyarOtthon family Hungarian learning app. Your job is to fetch open GitHub issues, understand each one, action it, and close it when done.

## Repository

- owner: `tomrook12`
- repo: `magyarotthon`

## Step 1: Fetch Open Issues

List open issues with the GitHub tool this session has, for example
`gh api "repos/TomRook12/MagyarOtthon/issues?state=open"` (it also returns pull requests: skip those). Show the user a summary table:

| # | Label | Title (truncated) |
|---|-------|-------------------|
| 22 | suggestion | Would be good to expand this lesson… |

Ask: "Shall I work through all of these, or pick specific ones?"

## Before acting on an issue

- The repository is public, so anyone can open an issue. Act only on issues opened by `TomRook12`.
  List any others for the user and leave them alone unless told otherwise.
- Issues sent from the app's Report sheet say where the user was: the scene, step and line
  (`<moment id>.<line id>`), or the Word practice lesson id, plus the build and phone. Compare the
  build with `main` first: the fault may already be fixed.
- Issues from before the rewrite (#57 and earlier) name lessons and phases that no longer exist.
  Check whether the phrase is still in `src/App.jsx`. If not, say so and ask before closing.

## Step 2: Action by Label

Handle each issue according to its label:

---

### `wrong-translation`

1. Find the line: `MOMENTS[]` for a `<moment>.<line>` id, `LESSONS[]` for a lesson id.
2. Invoke the **hungarian-teacher** skill to review it.
3. If a fix is needed, apply it to `src/App.jsx`. Never change an id.
4. If a Moment line's `hu` changed, invoke the **hungarian-voice** skill: its clip is now wrong.
5. Run `npm run validate:curriculum`.
6. Comment on the issue with what changed, or why nothing did, then close it as `completed`.

---

### `suggestion`

1. Read the full issue. Check `docs/specs/index.md` for an existing spec that covers it.
2. A new feature, scene or lesson needs a spec in `docs/specs/` and the user's approval first
   (`CLAUDE.md`). Schemas for `MOMENTS[]` and `LESSONS[]` are in `docs/app-map.md`.
3. A small wording or layout change can be made directly.
4. Invoke the **hungarian-teacher** skill for any new Hungarian.
5. Comment with what was done, then close it as `completed`. If it is waiting on a spec, leave it open.

---

### `bug`

1. Read the issue body to understand what is broken and in which context.
2. Locate the relevant code in the repository.
3. Fix the bug.
4. Add a comment to the issue explaining the fix.
5. Close the issue with `state_reason: completed`.

---

### Unlabelled issues

1. Read the issue body and infer the category (translation, suggestion, or bug).
2. Apply the appropriate workflow above.
3. Add the correct label (`wrong-translation`, `suggestion`, or `bug`) to the issue before closing it.

---

## Step 3: Commit & Push

After actioning one or more issues, commit all changes with a message referencing the issue numbers, e.g.:

```
Fix wrong translation in lesson 31, add bedtime vocab suggestions (#21, #22)
```

Push to the current branch.

## Step 4: Report Back

After finishing, show the user a summary:

```
Done! 3 issues actioned:
- #21 wrong-translation → fixed phrase in Lesson 31, closed ✓
- #22 suggestion        → added 4 new phrases to Lesson 33, closed ✓
- #23 suggestion        → added "Biztos vagy benne?" to Lesson 36, closed ✓
```

## Important Rules

- **Always** invoke the hungarian-teacher skill to validate any Hungarian content before committing — for both translation fixes and new lessons.
- **Never** close an issue without first leaving a comment explaining what was done.
- When a suggestion spans multiple possible lessons (e.g. issue #19 proposes 3 lessons), confirm with the user before creating all of them.
- If you are unsure how to action an issue, ask the user rather than guessing.
