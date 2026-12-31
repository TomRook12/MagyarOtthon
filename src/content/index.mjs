// The whole Path: every Stage's content, in order. App.jsx, the validator and the voice script all read it from here.
// Files in built/ are made from the lesson drafts by scripts/build-lessons.mjs.
import * as s1 from "./stage-1.mjs";
import * as s2 from "./stage-2.mjs";
import * as b2 from "./built/stage-2.mjs";
import * as b3 from "./built/stage-3.mjs";
import * as b4 from "./built/stage-4.mjs";
import * as b5 from "./built/stage-5.mjs";
import * as b6 from "./built/stage-6.mjs";
import * as b7 from "./built/stage-7.mjs";
import * as b8 from "./built/stage-8.mjs";
import { PICTURES } from "../shared/pictures.mjs";
import { WORD_PICTURES } from "../shared/word-pictures.mjs";

const STAGE_PARTS=[[s1],[s2,b2],[b3],[b4],[b5],[b6],[b7],[b8]];
const PARTS=STAGE_PARTS.flat();
const all=key=>PARTS.flatMap(p=>p[key]||[]);
// A Moment's picture (art, frames, alt, spots) is in shared/pictures.mjs under the same id. It is joined here, so
// the app, the validator and the voice script still see one MOMENTS list with those fields.
const withPicture=m=>{if(!PICTURES[m.id])throw new Error(`no picture for moment ${m.id}`);return {...m,...PICTURES[m.id]};};
// A word's picture is a close-up of a scene (`pic:[moment,frame,spot]`) or drawn alone (`pic:true`, from the list).
const drawn=new Set(WORD_PICTURES);
export const MOMENTS=all("MOMENTS").map(withPicture), WORDS=all("WORDS").map(w=>drawn.has(w.id)?{...w,pic:true}:w), SHAPES=all("SHAPES"), WORD_LESSONS=all("WORD_LESSONS"),
  SOUND_WORDS=all("SOUND_WORDS"), SOUND_LESSONS=all("SOUND_LESSONS"),
  SENTENCES=all("SENTENCES"), PATTERNS=all("PATTERNS"), MIXES=all("MIXES"), CHATS=all("CHATS"), STORIES=all("STORIES"), TALKS=all("TALKS"),
  THREADS=all("THREADS");
export const STAGES=STAGE_PARTS.map(parts=>({...parts[0].STAGE,levels:parts.flatMap(p=>p.LEVELS)}));
export const LEVELS=all("LEVELS");
