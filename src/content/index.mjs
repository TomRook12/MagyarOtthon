// The whole Path: every Stage's content, in order. App.jsx, the validator and the voice script all read it from here.
import * as s1 from "./stage-1.mjs";
import * as s2 from "./stage-2.mjs";
import { PICTURES } from "../shared/pictures.mjs";

const PARTS=[s1,s2];
const all=key=>PARTS.flatMap(p=>p[key]||[]);
// A Moment's picture (art, frames, alt, spots) is in shared/pictures.mjs under the same id. It is joined here, so
// the app, the validator and the voice script still see one MOMENTS list with those fields.
const withPicture=m=>{if(!PICTURES[m.id])throw new Error(`no picture for moment ${m.id}`);return {...m,...PICTURES[m.id]};};
export const MOMENTS=all("MOMENTS").map(withPicture), WORDS=all("WORDS"), WORD_LESSONS=all("WORD_LESSONS"),
  SOUND_WORDS=all("SOUND_WORDS"), SOUND_LESSONS=all("SOUND_LESSONS"),
  SENTENCES=all("SENTENCES"), PATTERNS=all("PATTERNS"), MIXES=all("MIXES"), CHATS=all("CHATS"), STORIES=all("STORIES"),
  THREADS=all("THREADS");
export const STAGES=PARTS.map(p=>({...p.STAGE,levels:p.LEVELS}));
export const LEVELS=all("LEVELS");
