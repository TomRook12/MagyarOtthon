// Joins two copies of a person's progress (the `stats` object) that were changed on different phones.
// Pure, so node can test it: scripts/test-account.mjs. The rules are in docs/specs/accounts-and-sync.md.
//
//   mine   this phone's stats. Its settings, open report and last lesson are kept.
//   theirs the server's copy
//   base   what this phone and the server last agreed on, or null on a first sign-in
//
// A record only one side has changed since `base` is taken from that side. The rules below settle the rest.

const isObj=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const obj=x=>isObj(x)?x:{};
const list=x=>Array.isArray(x)?x:[];
// Compares values whatever order their keys are in: the server's jsonb does not keep key order.
function same(a,b){
  if(a===b)return true;
  if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((x,i)=>same(x,b[i]));
  if(!isObj(a)||!isObj(b))return false;
  const k=Object.keys(a);
  return k.length===Object.keys(b).length&&k.every(x=>Object.hasOwn(b,x)&&same(a[x],b[x]));
}
const higher=(a,b)=>Math.max(Number(a)||0,Number(b)||0);
const later=(a,b)=>a>b?a:b;     // ISO dates sort as text
const earlier=(a,b)=>a<b?a:b;
const either=(a,b)=>!!(a||b);
const union=(a,b)=>[...new Set([...list(a),...list(b)])].sort();

const FIELDS={
  runs:higher,best:higher,attempts:higher,right:higher,wrong:higher,said:higher,
  last:later,lastSeen:later,lastCorrect:later,
  complete:earlier,
  passed:either,grammarSeen:either,
  endings:union,
  tonight:(a,b)=>(a.at||0)>=(b.at||0)?a:b,
};
// Joins two records field by field. A field with no rule keeps this phone's value.
function joinFields(a,b){
  const out={...b,...a};
  for(const k in FIELDS)if(a[k]!=null&&b[k]!=null)out[k]=FIELDS[k](a[k],b[k]);
    else if(a[k]==null&&b[k]!=null)out[k]=b[k];
  return out;
}
// Words and lines. Level and due date move together: the sooner date wins, so nothing is forgotten.
// Level 0 has never been scheduled, so its date means nothing and it gives way.
function joinSchedule(a,b){
  const rank=r=>[r.box>0?0:1,r.due||"9999",r.box||0];
  const [x,y]=[rank(a),rank(b)], i=x.findIndex((v,j)=>v!==y[j]);
  const win=i<0||x[i]<y[i]?a:b;
  return{...joinFields(a,b),box:win.box,due:win.due};
}
// Joins two maps of records. `join` settles a record that both sides have changed.
function joinMap(mine,theirs,base,join){
  const out={};
  for(const k of new Set([...Object.keys(theirs),...Object.keys(mine)])){
    const a=mine[k],b=theirs[k],was=base[k];
    if(b==null)out[k]=a;
    else if(a==null)out[k]=b;
    else if(was!=null&&same(a,was))out[k]=b;
    else if(was!=null&&same(b,was))out[k]=a;
    else out[k]=join(a,b);
  }
  return out;
}
// Minutes: { phone id: seconds }. Each phone only raises its own number, so the higher one is the newer one.
function joinTime(a,b){
  const out={...obj(b)};
  for(const id in obj(a))out[id]=higher(a[id],out[id]);
  return out;
}
const MAPS={
  lessonScores:joinFields,phraseScores:joinFields,moments:joinFields,wordLessons:joinFields,
  words:joinSchedule,lines:joinSchedule,sentences:later,
  time:joinTime,goals:higher,
};

// What stays on this phone. `sync` is the record of the last sync, the report being written can hold private text,
// and `phoneId` tells this phone's minutes from another's.
const PHONE_ONLY=["report","sync","phoneId"];
// These differ between phones on purpose. They are backed up, but a difference is not a reason to sync:
// two phones would otherwise take turns overwriting each other for ever.
const PHONE_FIRST=["settings","lastActiveLessonId"];

export function mergeStats(mine,theirs,base=null){
  const [m,t,was]=[obj(mine),obj(theirs),obj(base)];
  const out={...m};
  for(const k in t){
    if(k in MAPS||k==="days"||PHONE_ONLY.includes(k))continue;
    // A part this version of the app does not know is kept, and follows whichever side changed it.
    if(m[k]===undefined||(!PHONE_FIRST.includes(k)&&base&&same(m[k],was[k])))out[k]=t[k];
  }
  for(const k in MAPS)out[k]=joinMap(obj(m[k]),obj(t[k]),obj(was[k]),MAPS[k]);
  out.days=union(m.days,t.days);
  return out;
}

const without=(stats,keys)=>JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(obj(stats)).filter(([k])=>!keys.includes(k)))));
// What may leave the phone.
export const forServer=stats=>without(stats,PHONE_ONLY);
// Is there anything here that the server has not got? `base` is what both sides last agreed on.
export const needsSync=(stats,base)=>!base||!same(without(stats,[...PHONE_ONLY,...PHONE_FIRST]),without(base,PHONE_FIRST));
// Has anything been learned on this phone at all?
export const hasProgress=stats=>[...Object.keys(MAPS),"days"].some(k=>Object.keys(stats?.[k]||{}).length>0);
