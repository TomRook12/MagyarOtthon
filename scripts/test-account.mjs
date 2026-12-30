#!/usr/bin/env node
// Tests the progress merge rules in src/account/merge.mjs.   npm run test:account
import test from "node:test";
import assert from "node:assert/strict";
import { mergeStats, forServer } from "../src/account/merge.mjs";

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
