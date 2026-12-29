# ADR 0013: Sound kept on the phone Stage by Stage

**Status:** Accepted 2026-12-29, as planned in [the course design](../specs/course-architecture.md). Amends [ADR 0008](0008-image-files-with-service-worker.md).
**Date:** 2026-12-29

## Context

The app used to download every file on the first visit, and every file again after each update. Stages 2 and 3 add about
1,200 clips, and later Stages many more. One small fix would have cost the whole download again.

## Decision

- **The app itself is kept from the first visit:** code, pictures, fonts, and Stage 1's sound.
- **From Stage 2 on, sound comes by Stage.** The app asks for the Stage you are in and the one after it, so the next Stage
  is ready before you reach it. It asks when it opens and when the phone comes back online.
- **Any other clip is kept once it has been played.**
- **An update keeps what has not changed.** The service worker compares each kept file's content with the new version's, and
  only downloads what differs. Changing one clip downloads one clip.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Keep downloading everything | About 15 MB for each update already, and growing with every Stage |
| A download button for each Stage | One more thing to remember, and forgetting it means no sound on the train |
| Keep clips only as they are played | A new Step would be silent offline |

## Consequences

- A learner who opens a Stage far ahead of their own, offline, has no sound there. The words on screen still work.
- A new Stage's clips must sit in `public/audio/sN/`.
