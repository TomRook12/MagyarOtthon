// The whole Path, every Stage loaded: for the validator, the voice script and the other tools. The app reads path.mjs instead,
// which loads the later Stages when they are needed (ADR 0016).
// Files in built/ are made from the lesson drafts by scripts/build-lessons.mjs. A new Stage needs nothing added here.
import { STAGES, loadStages } from "./path.mjs";
await loadStages(STAGES.length);
export * from "./path.mjs";
