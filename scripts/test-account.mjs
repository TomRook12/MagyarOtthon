#!/usr/bin/env node
// Tests the progress merge rules and syncing in src/account/, with a pretend server.   npm run test:account
import test from "node:test";
import assert from "node:assert/strict";
import { mergeStats, forServer, needsSync } from "../src/account/merge.mjs";
import { syncOnce, signedIn, signedOut, isSomeoneElses } from "../src/account/sync.mjs";

const empty=()=>({lastActiveLessonId:null,lessonScores:{},phraseScores:{},moments:{},lines:{},words:{},wordLessons:{},sentences:{},days:[],report:null,settings:{autoPlayAudio:true}});
const st=o=>({...empty(),...o});
const both=(a,b,base)=>[mergeStats(st(a),st(b),base&&st(base)),mergeStats(st(b),st(a),base&&st(base))];

test("days and endings keep everything from both",()=>{
  for(const m of both({days:["2026-12-02","2026-12-01"],moments:{x:{endings:["b"]}}},{days:["2026-12-01","2026-12-03"],moments:{x:{endings:["a","b"]}}})){
    assert.deepEqual(m.days,["2026-12-01","2026-12-02","2026-12-03"]);
    assert.deepEqual(m.moments.x.endings,["a","b"]);
  }
});
test("counts take the higher number, dates the later one",()=>{
  for(const m of both({wordLessons:{w:{runs:3,last:"2026-12-01"}},phraseScores:{p:{right:1,wrong:4,lastSeen:"2026-12-01",lastCorrect:"2026-12-05"}}},
    {wordLessons:{w:{runs:2,last:"2026-12-09"}},phraseScores:{p:{right:5,wrong:0,lastSeen:"2026-12-08",lastCorrect:"2026-12-02"}}})){
    assert.deepEqual(m.wordLessons.w,{runs:3,last:"2026-12-09"});
    assert.deepEqual(m.phraseScores.p,{right:5,wrong:4,lastSeen:"2026-12-08",lastCorrect:"2026-12-05"});
  }
});
test("best, attempts, passed and grammarSeen",()=>{
  for(const m of both({lessonScores:{1:{best:90,attempts:1,passed:true,grammarSeen:false}}},{lessonScores:{1:{best:40,attempts:4,passed:false,grammarSeen:true}}}))
    assert.deepEqual(m.lessonScores[1],{best:90,attempts:4,passed:true,grammarSeen:true});
});
test("complete keeps the earlier date, and one side is enough",()=>{
  for(const m of both({moments:{x:{complete:"2026-12-05"},y:{runs:1,complete:"2026-12-05"}}},{moments:{x:{complete:"2026-12-02"},y:{runs:2}}})){
    assert.equal(m.moments.x.complete,"2026-12-02");assert.equal(m.moments.y.complete,"2026-12-05");
  }
});
test("tonight keeps the later choice",()=>{
  const old={line:"a",at:1,said:true},now={line:"b",at:2,said:null};
  for(const m of both({moments:{x:{tonight:old}}},{moments:{x:{tonight:now}}}))assert.deepEqual(m.moments.x.tonight,now);
});
test("sentences keep the later date",()=>{
  for(const m of both({sentences:{s:"2026-12-01"}},{sentences:{s:"2026-12-04"}}))assert.equal(m.sentences.s,"2026-12-04");
});
test("words and lines: level and date come together from the sooner date",()=>{
  for(const k of["words","lines"])for(const m of both({[k]:{w:{box:4,due:"2027-01-10",said:1}}},{[k]:{w:{box:1,due:"2026-12-31",said:3}}}))
    assert.deepEqual(m[k].w,{box:1,due:"2026-12-31",said:3});
});
test("a word never scheduled gives way to one that is",()=>{
  for(const m of both({lines:{l:{box:0,due:"2026-12-01",said:2}}},{lines:{l:{box:3,due:"2026-12-20",said:0}}}))
    assert.deepEqual(m.lines.l,{box:3,due:"2026-12-20",said:2});
});
test("a word learned on one phone is not pulled back by the other's old copy",()=>{
  const was={words:{w:{box:1,due:"2026-12-01"},v:{box:1,due:"2026-12-01"}}};
  for(const m of both({words:{w:{box:2,due:"2026-12-04"},v:{box:1,due:"2026-12-01"}}},{words:{w:{box:1,due:"2026-12-01"},v:{box:2,due:"2026-12-05"}}},was))
    assert.deepEqual(m.words,{w:{box:2,due:"2026-12-04"},v:{box:2,due:"2026-12-05"}});
});
test("key order does not count as a change",()=>{
  const m=mergeStats(st({words:{w:{box:1,due:"2026-12-01"}}}),st({words:{w:{box:2,due:"2026-12-09"}}}),st({words:{w:{due:"2026-12-01",box:1}}}));
  assert.equal(m.words.w.box,2);
});
test("different Steps finished offline are all kept",()=>{
  for(const m of both({wordLessons:{a:{runs:1,last:"2026-12-01"}}},{wordLessons:{b:{runs:1,last:"2026-12-02"}}},{}))
    assert.deepEqual(Object.keys(m.wordLessons).sort(),["a","b"]);
});
test("settings, last lesson and report stay this phone's",()=>{
  const report={kind:"bug",text:"x",context:[]};
  const m=mergeStats(st({settings:{autoPlayAudio:false},lastActiveLessonId:3,report}),st({settings:{autoPlayAudio:true},lastActiveLessonId:9}));
  assert.equal(m.settings.autoPlayAudio,false);assert.equal(m.lastActiveLessonId,3);assert.deepEqual(m.report,report);
});
test("parts and fields this version does not know are kept",()=>{
  const m=mergeStats(st({moments:{x:{runs:1}}}),st({future:{a:1},moments:{x:{runs:1,newField:7}}}));
  assert.deepEqual(m.future,{a:1});assert.equal(m.moments.x.newField,7);
});
test("merging twice changes nothing, and inputs are left alone",()=>{
  const a=st({days:["2026-12-02"],words:{w:{box:2,due:"2026-12-05"}},moments:{x:{runs:2,endings:["a"]}}});
  const b=st({days:["2026-12-01"],words:{w:{box:1,due:"2026-12-03"}},moments:{x:{runs:1,endings:["b"]}}});
  const [a0,b0]=[structuredClone(a),structuredClone(b)], once=mergeStats(a,b);
  assert.deepEqual(mergeStats(once,b),once);assert.deepEqual(mergeStats(a,once),once);
  assert.deepEqual([a,b],[a0,b0]);
});
test("an empty or damaged copy loses nothing",()=>{
  const a=st({days:["2026-12-02"],words:{w:{box:2,due:"2026-12-05"}}});
  for(const bad of[null,{},{days:"no",words:[1],moments:null}])assert.deepEqual(mergeStats(a,bad),a);
});
test("the unsent report never leaves the phone",()=>{
  assert.equal("report" in forServer(st({report:{text:"private"}})),false);
});

// ── Syncing, against a pretend server that behaves as the database does: a write must name the version it replaces.
const U={id:"a",email:"a@example.com"};
const makeServer=()=>{
  const s={row:null,writes:0,down:false,loseReply:false,beforeWrite:null,
    async read(){if(s.down)throw new Error("down");return s.row&&structuredClone(s.row);},
    async write(data,version){
      if(s.down)throw new Error("down");
      const f=s.beforeWrite;s.beforeWrite=null;f?.();
      if((s.row?.version??null)!==version)return null;
      s.row={data:structuredClone(data),version:(version||0)+1};s.writes++;
      if(s.loseReply){s.loseReply=false;throw new Error("lost");}
      return s.row.version;
    }};
  return s;
};
const makePhone=stats=>{const p={stats,get:()=>p.stats,set:fn=>{p.stats=fn(p.stats);}};return p;};
const clean=x=>({...empty(),...x});
const sync=(phone,server,userId="a")=>syncOnce({phone,server,userId,clean,now:()=>1});
const on=o=>makePhone(signedIn(st(o),U));
const learn=(p,o)=>p.set(s=>({...s,...o(s)}));
const seen=p=>{const{settings,lastActiveLessonId,...r}=forServer(p.stats);return r;};

test("first sign-in uploads what is on the phone and changes none of it",async()=>{
  const p=on({days:["2026-12-01"],words:{w:{box:1,due:"2026-12-02"}}}), s=makeServer(), before=forServer(p.stats);
  assert.equal(await sync(p,s),"saved");
  assert.deepEqual(forServer(p.stats),before);assert.deepEqual(s.row.data,before);assert.equal(p.stats.sync.at,1);
  assert.equal("sync" in s.row.data,false);assert.equal("report" in s.row.data,false);
});
test("a second, empty phone gets everything, and causes no upload",async()=>{
  const s=makeServer(), a=on({days:["2026-12-01"],words:{w:{box:1,due:"2026-12-02"}}}), b=on({});
  await sync(a,s);await sync(b,s);
  assert.deepEqual(seen(b),seen(a));assert.equal(s.writes,1);
});
test("two phones used offline both end up with everything",async()=>{
  const s=makeServer(), a=on({days:["2026-12-01"]}), b=on({});
  await sync(a,s);await sync(b,s);
  learn(a,x=>({days:[...x.days,"2026-12-02"],wordLessons:{one:{runs:1,last:"2026-12-02"}}}));
  learn(b,x=>({days:[...x.days,"2026-12-03"],wordLessons:{two:{runs:1,last:"2026-12-03"}}}));
  await sync(a,s);await sync(b,s);await sync(a,s);
  assert.deepEqual(seen(a),seen(b));assert.deepEqual(a.stats.days,["2026-12-01","2026-12-02","2026-12-03"]);
  assert.deepEqual(Object.keys(a.stats.wordLessons).sort(),["one","two"]);
});
test("phones with different settings keep them and do not take turns uploading",async()=>{
  const s=makeServer(), a=on({days:["2026-12-01"]}), b=on({settings:{autoPlayAudio:false},lastActiveLessonId:4});
  for(let i=0;i<4;i++){await sync(a,s);await sync(b,s);}
  assert.equal(s.writes,1);assert.equal(a.stats.settings.autoPlayAudio,true);assert.equal(b.stats.settings.autoPlayAudio,false);
});
test("a part this version does not know follows whoever changed it, and settles",async()=>{
  const s=makeServer(), a=on({future:1,days:["2026-12-01"]}), b=on({});
  await sync(a,s);await sync(b,s);learn(b,()=>({future:2}));
  for(let i=0;i<4;i++){await sync(b,s);await sync(a,s);}
  assert.equal(a.stats.future,2);assert.equal(s.writes,2);
});
test("another phone saving in between is joined, not overwritten",async()=>{
  const s=makeServer(), a=on({days:["2026-12-01"]});
  await sync(a,s);learn(a,()=>({days:["2026-12-01","2026-12-02"]}));
  s.beforeWrite=()=>{s.row={version:s.row.version+1,data:{...s.row.data,days:["2026-12-01","2026-12-09"]}};};
  assert.equal(await sync(a,s),"saved");
  assert.deepEqual(s.row.data.days,["2026-12-01","2026-12-02","2026-12-09"]);
});
test("an answer given during a sync is kept, and still counts as not backed up",async()=>{
  const s=makeServer(), a=on({days:["2026-12-01"]});
  s.beforeWrite=()=>learn(a,()=>({words:{late:{box:1,due:"2026-12-05"}}}));
  await sync(a,s);
  assert.ok(a.stats.words.late);assert.equal(needsSync(a.stats,a.stats.sync.base),true);
  await sync(a,s);assert.ok(s.row.data.words.late);
});
test("no connection leaves the phone as it was; a lost reply does no harm",async()=>{
  const s=makeServer(), a=on({days:["2026-12-01"]});
  s.down=true;const before=structuredClone(a.stats);
  await assert.rejects(sync(a,s));assert.deepEqual(a.stats,before);
  s.down=false;s.loseReply=true;await assert.rejects(sync(a,s));
  assert.equal(await sync(a,s),"saved");assert.equal(s.writes,1);assert.deepEqual(a.stats.days,["2026-12-01"]);
});
test("a server restored from an old backup does not undo the phone",async()=>{
  const s=makeServer(), a=on({words:{w:{box:1,due:"2026-12-02"}},days:["2026-12-01"]});
  await sync(a,s);const old=structuredClone(s.row);
  learn(a,()=>({days:["2026-12-01","2026-12-02"]}));await sync(a,s);
  s.row=old;await sync(a,s);assert.deepEqual(s.row.data.days,["2026-12-01","2026-12-02"]);
  s.row=null;await sync(a,s);assert.deepEqual(s.row.data.days,["2026-12-01","2026-12-02"]);
});
test("signing out during a sync stops it",async()=>{
  const s=makeServer(), a=on({days:["2026-12-01"]});
  s.beforeWrite=()=>a.set(signedOut);
  assert.equal(await sync(a,s),"stopped");assert.equal(a.stats.sync.signedIn,false);assert.deepEqual(a.stats.days,["2026-12-01"]);
});
test("a different account on the same phone has to choose",async()=>{
  const B={id:"b",email:"b@example.com"}, a=on({days:["2026-12-01"]});a.set(signedOut);
  assert.equal(isSomeoneElses(a.stats,"a"),false);assert.equal(isSomeoneElses(a.stats,"b"),true);
  assert.equal(isSomeoneElses(st({days:["2026-12-01"]}),"b"),false);   // never signed in: it is simply theirs
  const s=makeServer();s.row={version:3,data:st({days:["2026-12-20"]})};
  const own=makePhone(signedIn(a.stats,B,{choice:"account",blank:empty()}));await sync(own,s,"b");
  assert.deepEqual(own.stats.days,["2026-12-20"]);assert.deepEqual(s.row.data.days,["2026-12-20"]);
  const add=makePhone(signedIn(a.stats,B,{choice:"add",blank:empty()}));await sync(add,s,"b");
  assert.deepEqual(s.row.data.days,["2026-12-01","2026-12-20"]);
});
test("signing in again on the same account carries on from the last sync",async()=>{
  const s=makeServer(), a=on({words:{w:{box:1,due:"2026-12-02"}}});await sync(a,s);
  a.set(signedOut);learn(a,()=>({words:{w:{box:2,due:"2026-12-05"}}}));
  a.set(x=>signedIn(x,U));await sync(a,s);
  assert.deepEqual(s.row.data.words.w,{box:2,due:"2026-12-05"});
});
test("300 random mixes of learning, syncing and lost connections lose nothing and settle",async()=>{
  let seed=7;const rnd=n=>{seed=(seed*1664525+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
  for(let run=0;run<300;run++){
    const s=makeServer(), phones=[on({}),on({}),on({})], days=new Set(), steps={};
    for(let i=0;i<25;i++){
      const p=phones[rnd(3)];
      if(rnd(2)){
        const d=`2026-12-${String(1+rnd(28)).padStart(2,"0")}`, k="s"+rnd(5);days.add(d);
        learn(p,x=>{const runs=(x.wordLessons[k]?.runs||0)+1;steps[k]=Math.max(steps[k]||0,runs);
          return{days:x.days.includes(d)?x.days:[...x.days,d],wordLessons:{...x.wordLessons,[k]:{runs,last:d}}};});
      }else{s.down=!rnd(4);s.loseReply=!rnd(5);await sync(p,s).catch(()=>{});s.down=s.loseReply=false;}
    }
    for(let i=0;i<2;i++)for(const p of phones)await sync(p,s);
    const writes=s.writes;for(const p of phones)await sync(p,s);
    assert.equal(s.writes,writes);
    for(const p of phones){
      assert.deepEqual(p.stats.days.slice().sort(),[...days].sort());
      for(const k in steps)assert.ok(p.stats.wordLessons[k].runs>=steps[k]);
    }
  }
});
