// Checks the lesson drafts in docs/curriculum/lessons/ against the course map and the rules in docs/specs/path-to-b2.md.
//   node scripts/check-lessons.mjs          every draft
//   node scripts/check-lessons.mjs 3.2      the same, but shows only what concerns that Level
//   node scripts/check-lessons.mjs owed 3.2 the words that still have to come back after that Level
//   node scripts/check-lessons.mjs pace     is each Level bringing back its share of the Stage before? Fails if one is behind
//   node scripts/check-lessons.mjs pace 6.6 the same, and which words that Level should bring back, most needed first
import fs from "node:fs";
import path from "node:path";
import { readMap, wordsOf } from "./course-map.mjs";
import { PICTURES } from "../src/shared/pictures.mjs";
import { DIR, drafted, figures, readLesson, tok, tonightOf, turnsOf } from "./lesson-format.mjs";

const args = process.argv.slice(2), owed = args[0] === "owed", pace = args[0] === "pace", only = owed || pace ? args[1] : args[0];
const KINDS = { w: "Words", p: "Pattern", x: "Mix", m: "Scene", c: "Chat", t: "Story", b: "Look back", o: "Your own words" };
const RETURNS = 8;                                  // T3: a new word is met again in this many later steps
const maxBuilt = stage => stage === 2 ? 3 : 6;      // new word-plus-ending forms in one step
const JOINERS = new Set("ha hogy mert ezért azért aki akit akinek ami amit ahol ahova amikor miután mielőtt amíg mire mintha viszont csakhogy különben mégis mégsem hanem bár pedig ahogy mióta hátha".split(" "));
const MAX_SHAPES = 6;                                // and in all, with the forms taught by name
const problems = [], bad = (level, where, text) => problems.push({ level, line: `${where}: ${text}` });

const map = readMap(), known = new Map(), taught = new Set(), said = new Map(), all = [];   // known: spelling -> its map word
const learn = (hu, key) => tok(hu).forEach(t => { if (!known.has(t)) known.set(t, new Set()); known.get(t).add(key); });
const phrase = new Map(), shown = new Map();        // map words of two words; shapes a pattern step teaches by name (torkom -> it-hurts)
const learnWord = w => { learn(w.hu, w.key); w.form.split(",").forEach(f => learn(f, w.key)); if (tok(w.hu).length > 1 && !w.form.trim()) phrase.set(w.key, tok(w.hu)); };
// The words a spelling stands for. Two words spelt the same are told apart by the mark in the line (fél, fél#2).
const meant = (t, twin) => { const all = [...known.get(t) || []]; if (twin) return all.filter(k => k.endsWith(`#${twin}`)); return all.length > 1 ? all.filter(k => !k.includes("#")) : all; };
// Levels written by hand: the app's own words, with their taught forms (kérsz, tejet).
const WORDS = [...(await import("../src/content/stage-1.mjs")).WORDS, ...(await import("../src/content/stage-2.mjs")).WORDS], keys = map.flatMap(wordsOf);
const keyOf = w => { const base = w.form ? WORDS.find(x => x.id === w.form) : null; if (base) return keyOf(base); const t = tok(w.hu); return keys.find(k => [k.hu, ...k.form.split(",")].some(f => tok(f).some(x => t.includes(x))))?.key; };
WORDS.forEach(w => { const key = keyOf(w); if (key) learn(w.hu, key); });
let last = null;
const ending = new Map();                           // a spelling -> the pattern that taught its ending
const read = new Set();                             // the drafts this run has judged
for (const level of map) {
  if (!fs.existsSync(path.join(DIR, `${level.no}.md`))) {   // no draft: a built Level, or one not written yet
    level.steps.forEach(s => { s.words.forEach(learnWord); if (s.kind === "p") taught.add(s.id); });
    if (all.length && level.stage > 2) break;
    continue;
  }
  read.add(level.no);
  const fig = figures(level.stage), steps = readLesson(level.no, (at, text) => bad(level.no, at, text)), no = level.no;
  const plan = level.steps.map(s => `${s.kind} ${s.id}`).join(", "), have = steps.filter(s => "wp".includes(s.kind)).map(s => `${s.kind} ${s.id}`).join(", ");
  if (plan !== have) bad(no, `${no}.md`, `the map wants ${plan}; the draft has ${have}`);
  for (const s of steps) {
    const planned = level.steps.find(x => x.id === s.id);
    s.level = no; s.words = "wp".includes(s.kind) && planned ? planned.words : [];
    s.words.forEach(learnWord);
    if (s.kind === "p") taught.add(s.id);
    if (!"wp".includes(s.kind) && s.forms.length) bad(no, s.at, "a step with nothing new can't teach a form");
    for (const f of s.forms) { if (!known.has(f.of.toLowerCase())) bad(no, f.at, `"${f.of}" is not known yet`); else meant(f.of.toLowerCase(), f.twin).forEach(k => learn(f.hu, k)); }
    if (s.kind === "p") s.forms.forEach(f => { if (!shown.has(f.hu.toLowerCase())) shown.set(f.hu.toLowerCase(), s.id); });
    for (const b of s.built) {
      if (!known.has(b.of.toLowerCase())) bad(no, b.at, `"${b.of}" is not known yet`);
      else meant(b.of.toLowerCase(), b.twin).forEach(k => learn(b.hu, k));
      if (!ending.has(b.hu.toLowerCase())) ending.set(b.hu.toLowerCase(), b.by);
      if (!taught.has(b.by)) bad(no, b.at, `the ending "${b.by}" is not taught yet`);
    }
    if (s.built.length > maxBuilt(level.stage)) bad(no, s.at, `${s.built.length} new word-and-ending forms, ${maxBuilt(level.stage)} at most`);
    if (s.forms.length + s.built.length > MAX_SHAPES) bad(no, s.at, `${s.forms.length + s.built.length} new shapes of words, ${MAX_SHAPES} at most, forms and built together`);
    if (s.kind === "c") {
      const turns = turnsOf(s);
      // The chat ends on a choice of lines to say at home. With none, there was nothing to press (found in Stages 6 to 8, after the build).
      if (s.tonight && s.tonight !== "none") bad(no, s.at, "`tonight` can only be `none`");
      else if (!s.tonight && tonightOf(s).length < 3) bad(no, s.at, "a chat needs 3 lines to say at home, or `- tonight: none`");
      if (turns.length < fig.turns[0] || turns.length > fig.turns[1]) bad(no, s.at, `a chat has ${fig.turns.join(" to ")} turns, each starting with a heard line; this has ${turns.length}`);
      if (turns.some(t => t.replies.length !== 2)) bad(no, s.at, "every heard line in a chat needs two replies under it");
      if (s.lines[0]?.act !== "heard") bad(no, s.at, "a chat starts with a heard line");
    }
    if (s.kind === "t") {
      if (s.heard.length < fig.story[0] || s.heard.length > fig.story[1]) bad(no, s.at, `a story has ${fig.story.join(" to ")} heard lines, this has ${s.heard.length}`);
      if (s.questions.length !== 3 || s.questions.some(q => q.answers.length !== 3)) bad(no, s.at, "a story needs 3 questions, each with a right answer and two wrong ones");
    }
    if (s.kind === "t" && level.stage > 5 && !(s.keys?.length >= 3 && s.keys.length <= 5)) bad(no, s.at, "a story needs 3 to 5 key words to retell it with (keys: a / b / c)");
    for (const w of s.keys || []) if (!known.has(w.toLowerCase())) bad(no, s.at, `"${w}" is not known yet, so it can't be a key word`);
    if (s.kind === "o") {
      const count = act => s.lines.filter(l => l.act === act).length;
      if (!s.prompt || !s.scene) bad(no, s.at, "Your own words needs a prompt and a scene");
      if (!count("short") || count("full") <= count("short")) bad(no, s.at, "Your own words needs a short model answer and a fuller one, with more lines");
      if (s.said.length) bad(no, s.at, "Your own words asks for no set line: use short and full");
      for (const w of s.lean || []) if (!known.has(w.toLowerCase())) bad(no, s.at, `"${w}" is not known yet, so it can't be leaned on`);
    } else if (s.lines.some(l => l.act === "short" || l.act === "full")) bad(no, s.at, "short and full belong to Your own words");
    for (const l of s.said) if (tok(l.hu).length > fig.line) bad(no, l.at, `${tok(l.hu).length} words to build, ${fig.line} at most in Stage ${level.stage}: "${l.hu}"`);
    // vagy is "or" between two things and "you are" elsewhere. The app tells them apart by a word after it: two clauses take a comma before it.
    for (const l of s.lines) if (/[^\s.!?] vagy [^\s]/i.test(l.hu) !== / or /i.test(l.en) && /vagy/i.test(l.hu)) bad(no, l.at, `"vagy" would be read the wrong way in "${l.hu}": put a comma or the end after "you are"`);
    const lines = [...s.said, ...s.heard];
    if (!lines.length) bad(no, s.at, "has no lines");
    if (s.scene && !PICTURES[s.scene]) bad(no, s.at, `there is no picture "${s.scene}" in src/shared/pictures.mjs`);
    if (s.frame && PICTURES[s.scene] && !PICTURES[s.scene].frames.includes(s.frame)) bad(no, s.at, `picture "${s.scene}" has no frame "${s.frame}"`);
    if (s.frame && !"wpxb".includes(s.kind)) bad(no, s.at, "a chat, a story and Your own words name the frame on each line, not on the scene");
    if ("pxb".includes(s.kind) && !s.scene && [2, 3, 4, 7, 8].includes(level.stage)) bad(no, s.at, "a pattern, a mix and a Look back open on a picture: - scene: <art folder> @<frame>");
    for (const l of s.lines) if (l.frame && PICTURES[s.scene] && !PICTURES[s.scene].frames.includes(l.frame)) bad(no, l.at, `picture "${s.scene}" has no frame "${l.frame}"`);
    s.uses = new Set(); s.ends = new Set();
    for (const l of lines) {
      const cold = tok(l.hu).filter(t => !known.has(t));
      if (cold.length) bad(no, l.at, `T1 not taught yet: ${cold.join(", ")} in "${l.hu}"`);
      const toks = tok(l.hu);
      toks.forEach((t, i) => {
        // An item of two words (minden rendben) is met only when both are there, side by side, in any of its forms.
        meant(t, l.sense[i]).forEach(k => { const w = phrase.get(k); if (!w || w.some((_, a) => w.every((_, j) => known.get(toks[i - a + j])?.has(k)))) s.uses.add(k); });
        if (ending.has(t)) s.ends.add(ending.get(t));
        if (shown.has(t) && !l.sense[i]) s.ends.add(shown.get(t));
      });
      // The mark goes on the word itself (fél#2). A form of it (félek) is told apart by its spelling, and the app would not know it with a mark.
      tok(l.hu).forEach((t, i) => { if (l.sense[i] && !keys.some(k => k.key.endsWith(`#${l.sense[i]}`) && [k.hu, ...k.form.split(",")].some(f => tok(f).includes(t)))) bad(no, l.at, `"${t}" needs no #${l.sense[i]} in "${l.hu}"`); });
      // The article az only stands in front of a vowel. Anywhere else it is "that", and the app has to be told.
      tok(l.hu).forEach((t, i, a) => { if (t === "az" && !l.sense[i] && (!/^[aáeéiíoóöőuúüű]/.test(a[i + 1] || "") || /^az?$/.test(a[i + 1]))) bad(no, l.at, `"az" means "that" in "${l.hu}": write az#2`); });
    }
    // Only a chat, a story, a scene and Your own words can play a line somebody else says. Anywhere else the build would leave it out.
    // (2.5's look back was built and approved this way: its heard lines only set the scene, and are all taught elsewhere.)
    if ("wpx".includes(s.kind) || (s.kind === "b" && no !== "2.5")) for (const l of s.heard) bad(no, l.at, `"${l.hu}" is a heard line, and the app can't play one in this kind of step: make it say, ask or tell`);
    for (const w of s.words) if (!s.uses.has(w.key)) bad(no, s.at, `"${w.hu}" is new here but no line uses it`);
    for (const f of [...s.forms, ...s.built]) if (!lines.some(l => tok(l.hu).includes(f.hu.toLowerCase()))) bad(no, f.at, `"${f.hu}" is declared but no line uses it`);
    for (const l of s.said) { if (said.has(l.hu) && s.kind !== "c" && s.kind !== "b") bad(no, l.at, `"${l.hu}" was already said in ${said.get(l.hu)}`); said.set(l.hu, `${no} ${s.id}`); }
    all.push(s);
  }
  if (level.stage > 2) { if (!steps.some(s => s.kind === "c") || !steps.some(s => s.kind === "t") || steps.filter(s => s.kind === "x").length < 2) bad(no, `${no}.md`, "a Level needs a chat, a story and two mixes"); }
  if (level.stage > 3 && steps.filter(s => s.kind === "o").length !== 1) bad(no, `${no}.md`, "a Level needs one Your own words");
  // T6 and T7, over each different line once
  const lines = [...new Map(steps.flatMap(s => s.said).map(l => [l.hu, l])).values()], mean = lines.reduce((a, l) => a + tok(l.hu).length, 0) / lines.length;
  const says = lines.filter(l => l.act === "say").length / lines.length;
  if (last && mean > last.mean + 0.5) bad(no, `${no}.md`, `T6 sentences grew from ${last.mean.toFixed(1)} to ${mean.toFixed(1)} words, half a word at most`);
  if (last && mean < last.mean - 0.5) bad(no, `${no}.md`, `T6 sentences shrank from ${last.mean.toFixed(1)} to ${mean.toFixed(1)} words: too many bare lines`);
  if (says < 1 / 3) bad(no, `${no}.md`, `T7 only ${Math.round(says * 100)}% answers or statements, a third at least`);
  last = { mean };
  // Two ideas in one line, by its joining word. From Stage 5 about a third is the aim. A count, not a rule: a Level about dates has fewer.
  const joined = level.stage > 4 ? `, ${Math.round(lines.filter(l => tok(l.hu).some(t => JOINERS.has(t))).length / lines.length * 100)}% join two ideas` : "";
  if (!owed && !pace && (!only || only === no)) console.log(`${no} ${level.title}: ${steps.length} steps, ${wordsOf(level).length} new words, ${lines.length} lines, ${mean.toFixed(1)} words a line, ${Math.round(says * 100)}% answers or statements${joined}`);
}
// A Level is judged by what came before it, so one drafted ahead of its turn can't be.
for (const no of drafted()) if (!read.has(no)) bad(no, `${no}.md`, `not checked: draft ${map.find((l, i) => l.stage > 2 && i < map.findIndex(x => x.no === no) && !read.has(l.no))?.no || "the Levels before it"} first`);
// T3, as far as the drafts go. What can't be judged yet is owed by the next Level.
const owes = [];
all.forEach((s, i) => s.words.forEach(w => {
  const at = all.map((x, k) => k > i && x.uses.has(w.key) ? k - i : 0).filter(Boolean), left = all.length - 1 - i;
  if (left >= 3 && !at.some(a => a <= 3)) bad(s.level, s.at, `T3 "${w.hu}" does not come back within 3 steps`);
  if (left >= 10 && !at.some(a => a > 3 && a <= 10)) bad(s.level, s.at, `T3 "${w.hu}" does not come back in steps 4 to 10`);
  if (at.length < RETURNS) owes.push({ w, level: s.level, more: RETURNS - at.length });
}));
// A pattern with a missing-word question is about a small word (már, kell), counted as a word. If it also puts its own ending on words
// (szólhattál volna: could-have), the app counts that ending too.
const smallWord = s => s.gaps.length > 0 && !s.built.some(b => b.by === s.id);
// The same for a pattern's ending, on any word. The app counts it, so the draft has to.
all.forEach((s, i) => {
  if (s.kind !== "p" || smallWord(s) || +s.level.split(".")[0] < 3 || !all.some(x => x.ends.has(s.id))) return;
  const at = all.map((x, k) => k > i && x.ends.has(s.id) ? k - i : 0).filter(Boolean), left = all.length - 1 - i;
  if (left >= 3 && !at.some(a => a <= 3)) bad(s.level, s.at, `T3 the ending "${s.id}" does not come back within 3 steps`);
  if (left >= 10 && !at.some(a => a > 3 && a <= 10)) bad(s.level, s.at, `T3 the ending "${s.id}" does not come back in steps 4 to 10`);
});
all.forEach((s, i) => { const five = all.slice(i, i + 5); if (five.length === 5 && five.every(x => "wp".includes(x.kind))) bad(s.level, s.at, "T5 five steps in a row bring something new"); });

// Nothing comes after the last Stage, so its words must be back in 8 later steps before it ends. Its last four Levels are let off:
// they have too few steps left, and Practice carries their words on.
const lastStage = map.filter(l => l.stage === map.at(-1).stage), judged = new Set(lastStage.slice(0, -4).map(l => l.no));
if (lastStage.every(l => read.has(l.no))) all.forEach((s, i) => {
  if (!judged.has(s.level)) return;
  const count = met => all.slice(i + 1).filter(met).length, tell = (name, n) => n < RETURNS && bad(s.level, s.at, `T3 ${name} is in ${n} later steps by the end of the last Stage, needs ${RETURNS}`);
  s.words.forEach(w => tell(`"${w.hu}"`, count(x => x.uses.has(w.key))));
  if (s.kind === "p" && !smallWord(s) && all.some(x => x.ends.has(s.id))) tell(`the ending "${s.id}"`, count(x => x.ends.has(s.id)));
});

// The pace of T3. Every word and ending of a Stage must be in 8 later steps by the end of the next Stage, so each Level of that
// next Stage brings back an even share. A Level that falls behind fails here, while it is still a draft.
function paceOf(no) {
  const level = map.find(l => l.no === no), stage = map.filter(l => l.stage === level.stage), k = stage.indexOf(level) + 1;
  const from = all.findIndex(s => s.level === stage[0].no), end = all.findLastIndex(s => s.level === no);
  const items = all.flatMap((s, i) => map.find(l => l.no === s.level).stage !== level.stage - 1 ? [] : [
    ...s.words.map(w => ({ name: w.hu, i, met: x => x.uses.has(w.key) })),
    ...(s.kind === "p" && !smallWord(s) && all.some(x => x.ends.has(s.id)) ? [{ name: `the ending "${s.id}"`, i, met: x => x.ends.has(s.id) }] : [])]);
  const due = (it, upTo) => Math.max(0, RETURNS - all.slice(it.i + 1, upTo).filter(it.met).length);
  const start = items.reduce((a, it) => a + due(it, from), 0), before = all.findIndex(s => s.level === no);
  return { start, left: items.reduce((a, it) => a + due(it, end + 1), 0), allowed: Math.floor(start * (1 - k / stage.length)),
    share: Math.max(0, items.reduce((a, it) => a + due(it, before), 0) - Math.floor(start * (1 - k / stage.length))),
    words: items.map(it => ({ name: it.name, now: due(it, before), after: due(it, end + 1) })) };
}
if (process.env.DRAFT_COUNTS) fs.writeFileSync(process.env.DRAFT_COUNTS, JSON.stringify(all.flatMap((s, i) => [
  ...s.words.map(w => [s.id, `"${w.hu}"`, all.slice(i + 1).filter(x => x.uses.has(w.key)).map(x => x.id)]),
  ...(s.kind === "p" && all.some(x => x.ends.has(s.id)) ? [[s.id, `the ending of "${s.id}"`, all.slice(i + 1).filter(x => x.ends.has(s.id)).map(x => x.id)]] : [])])));
if (pace) {
  const late = [];
  for (const no of read) {
    if (+no.split(".")[0] < 3 || (only && no !== only)) continue;
    // Once the whole Stage is written, only its end counts: everything is back, however the Levels shared it out.
    const p = paceOf(no), end = map.filter(l => l.stage === +no.split(".")[0]).at(-1).no, ok = p.left <= p.allowed || (read.has(end) && !paceOf(end).left);
    if (!ok) late.push(no);
    console.log(`${no}: ${ok ? "on pace" : "BEHIND "}  the last Stage still needs ${p.left} returns, ${p.allowed} at most by now (it began with ${p.start})`);
    if (only) {
      const list = p.words.filter(w => w.after > 0).sort((a, b) => b.after - a.after);
      console.log(`${no}'s share was ${p.share}. Still needed after it, most first:\n${list.map(w => `${w.name} ${w.after}`).join(", ")}`);
    }
  }
  if (only && !read.has(only)) {                    // not written yet: what the writer should plan for
    const last = [...read].at(-1), p = paceOf(last), level = map.find(l => l.no === only), stage = map.filter(l => l.stage === level.stage);
    if (level.stage === +last.split(".")[0]) {
      const share = Math.max(0, p.left - Math.floor(p.start * (1 - (stage.indexOf(level) + 1) / stage.length)));
      console.log(`${only} is not written yet. Its share: ${share} returns (one word in one step is one return). Most needed first:\n${p.words.filter(w => w.after > 0).sort((a, b) => b.after - a.after).map(w => `${w.name} ${w.after}`).join(", ")}`);
    }
  }
  if (late.length) { console.error(`\nBehind: ${late.join(", ")}. Bring back words of the Stage before in place of old, easy ones.`); process.exit(1); }
} else if (owed) {
  const upTo = map.findIndex(l => l.no === only), rows = owes.filter(o => map.findIndex(l => l.no === o.level) <= upTo).sort((a, b) => b.more - a.more);
  console.log(`${rows.length} words still need ${rows.reduce((a, r) => a + r.more, 0)} more steps between them:\n${rows.map(r => `${r.w.hu} (${r.level}) ${r.more}`).join(", ")}`);
} else {
  const show = problems.filter(p => !only || p.level === only);
  if (show.length) { console.error(`\n${show.length} problems:\n${show.map(p => p.line).join("\n")}`); process.exit(1); }
  console.log("\nLessons OK");
}
