// The whole Path: every Stage's content, in order. App.jsx, the validator and the voice script all read it from here.
// Files in built/ are made from the lesson drafts by scripts/build-lessons.mjs.
import * as s1 from "./stage-1.mjs";
import * as s2 from "./stage-2.mjs";
import * as b2 from "./built/stage-2.mjs";
import * as b3 from "./built/stage-3.mjs";

const STAGE_PARTS=[[s1],[s2,b2],[b3]];
const PARTS=STAGE_PARTS.flat();
const all=key=>PARTS.flatMap(p=>p[key]||[]);
export const MOMENTS=all("MOMENTS"), WORDS=all("WORDS"), SHAPES=all("SHAPES"), WORD_LESSONS=all("WORD_LESSONS"),
  SOUND_WORDS=all("SOUND_WORDS"), SOUND_LESSONS=all("SOUND_LESSONS"),
  SENTENCES=all("SENTENCES"), PATTERNS=all("PATTERNS"), MIXES=all("MIXES"), CHATS=all("CHATS"), STORIES=all("STORIES"),
  THREADS=all("THREADS");
export const STAGES=STAGE_PARTS.map(parts=>({...parts[0].STAGE,levels:parts.flatMap(p=>p.LEVELS)}));
export const LEVELS=all("LEVELS");
