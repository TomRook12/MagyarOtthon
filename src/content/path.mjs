// The Path as the app holds it (ADR 0016). Stages 1 and 2, and the list of every step (built/outline.mjs), are always here.
// loadStages(n) fetches the lessons of the Stages up to n and adds them to the lists below, which are never replaced.
// Stages always come in order, because a lesson uses words and sentences from the Stages before it.
// Scripts read index.mjs instead, which has every Stage loaded.
import * as s1 from "./stage-1.mjs";
import * as s2 from "./stage-2.mjs";
import * as b2 from "./built/stage-2.mjs";
import { OUTLINE } from "./built/outline.mjs";
import { PICTURES } from "../shared/pictures.mjs";
import { WORD_PICTURES } from "../shared/word-pictures.mjs";

const ALWAYS=[[s1],[s2,b2]];
// A Moment's picture (art, frames, alt, spots) is in shared/pictures.mjs under the same id. It is joined here, so
// the app, the validator and the voice script still see one MOMENTS list with those fields.
const withPicture=m=>{if(!PICTURES[m.id])throw new Error(`no picture for moment ${m.id}`);return {...m,...PICTURES[m.id]};};
// A word's picture is a close-up of a scene (`pic:[moment,frame,spot]`) or drawn alone (`pic:true`, from the list).
const drawn=new Set(WORD_PICTURES), withPic=w=>drawn.has(w.id)?{...w,pic:true}:w;

export const MOMENTS=[], WORDS=[], SHAPES=[], WORD_LESSONS=[], SOUND_WORDS=[], SOUND_LESSONS=[], SENTENCES=[], PATTERNS=[], MIXES=[],
  CHATS=[], STORIES=[], TALKS=[], THREADS=[];
const LISTS={MOMENTS,WORDS,SHAPES,WORD_LESSONS,SOUND_WORDS,SOUND_LESSONS,SENTENCES,PATTERNS,MIXES,CHATS,STORIES,TALKS,THREADS};
const JOIN={MOMENTS:withPicture,WORDS:withPic};
const add=part=>{for(const key in LISTS)LISTS[key].push(...(JOIN[key]?(part[key]||[]).map(JOIN[key]):part[key]||[]));};
ALWAYS.flat().forEach(add);

export const STAGES=[...ALWAYS.map(parts=>({...parts[0].STAGE,levels:parts.flatMap(p=>p.LEVELS)})),...OUTLINE.map(o=>({...o.stage,levels:o.levels}))];
export const LEVELS=STAGES.flatMap(s=>s.levels);
// What the lesson list shows of a step before its Stage is loaded: "kind:id" -> title, picture, words.
const sketches=new Map(OUTLINE.flatMap(o=>o.steps.map(({kind,show,...x})=>[`${kind}:${x.id}`,{...x,show:show.map(([id,hu])=>withPic({id,hu})),...(kind==="w"?{words:show.map(w=>w[0])}:{})}])));
export const sketchOf=(kind,id)=>sketches.get(`${kind}:${id}`);

let loaded=ALWAYS.length;
const listeners=[], fetched=new Map();
export const stagesLoaded=()=>loaded;
// How many words are in the Stages not loaded yet.
export const wordsToCome=()=>OUTLINE.slice(loaded-ALWAYS.length).reduce((n,o)=>n+o.words,0);
// `fn` runs now and after Stages are added, to rebuild whatever is worked out from the lists.
export function onStages(fn){fn();listeners.push(fn);}
const fetchStage=n=>{
  if(!fetched.has(n))fetched.set(n,import(`./built/stage-${n}.mjs`).catch(e=>{fetched.delete(n);throw e;}));
  return fetched.get(n);
};
export async function loadStages(upTo){
  const last=Math.min(upTo,STAGES.length), from=loaded+1;
  const parts=await Promise.all(Array.from({length:Math.max(0,last-loaded)},(_,i)=>fetchStage(from+i)));
  // Another call may have added some of them meanwhile.
  const fresh=parts.filter((_,i)=>from+i>loaded);
  if(!fresh.length)return;
  fresh.forEach(add);
  loaded=last;
  listeners.forEach(fn=>fn());
}
