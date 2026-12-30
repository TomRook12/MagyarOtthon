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
const MAPS={
  lessonScores:joinFields,phraseScores:joinFields,moments:joinFields,wordLessons:joinFields,
  words:joinSchedule,lines:joinSchedule,sentences:later,
};

export function mergeStats(mine,theirs,base=null){
  const was=obj(base);
  const out={...obj(theirs),...obj(mine)};   // keeps any part this version of the app does not know
  for(const k in MAPS)out[k]=joinMap(obj(mine?.[k]),obj(theirs?.[k]),obj(was[k]),MAPS[k]);
  out.days=union(mine?.days,theirs?.days);
  return out;
}

// What may leave the phone. The report being written can hold private text, so it stays.
export function forServer(stats){const{report,...rest}=stats;return rest;}
