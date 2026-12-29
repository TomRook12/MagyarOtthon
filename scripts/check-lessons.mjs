// Checks the lesson drafts in docs/curriculum/lessons/ against the course map and the rules in docs/specs/path-to-b2.md.
//   node scripts/check-lessons.mjs          every draft
//   node scripts/check-lessons.mjs 3.2      the same, but shows only what concerns that Level
//   node scripts/check-lessons.mjs owed 3.2 the words that still have to come back after that Level
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readMap, wordsOf } from "./course-map.mjs";

const DIR = process.env.LESSONS || path.join(path.dirname(fileURLToPath(import.meta.url)), "../docs/curriculum/lessons");
const args = process.argv.slice(2), owed = args[0] === "owed", only = owed ? args[1] : args[0];
const KINDS = { w: "Words", p: "Pattern", x: "Mix", m: "Scene", c: "Chat", t: "Story", b: "Look back" };
const RETURNS = 8;                                  // T3: a new word is met again in this many later steps
const maxBuilt = stage => stage === 2 ? 3 : 6;      // new word-plus-ending forms in one step
const tok = t => t.toLowerCase().replace(/[!?.,„”"–:;]/g, " ").split(/\s+/).filter(Boolean);
const problems = [], bad = (level, where, text) => problems.push({ level, line: `${where}: ${text}` });

function readLesson(no) {
  const steps = [];
  fs.readFileSync(path.join(DIR, `${no}.md`), "utf8").split("\n").forEach((line, i) => {
    const at = `${no}.md:${i + 1}`, step = steps.at(-1);
    if (!line.trim() || line.startsWith("# ") || line.startsWith("> ")) return;
    const head = line.match(/^## ([wpxmctb]) ([a-z0-9-]+) \| (.+?) \| (\S+)$/);
    if (head) return void steps.push({ kind: head[1], id: head[2], title: head[3], topic: head[4], said: [], heard: [], forms: [], built: [], at });
    let m;
    if (step && (m = line.match(/^- (tell|ask|say|heard): (.+?) = (.+)$/))) (m[1] === "heard" ? step.heard : step.said).push({ act: m[1], hu: m[2], en: m[3], at });
    else if (step && (m = line.match(/^- form: (\S+) < (\S+) = (.+)$/))) step.forms.push({ hu: m[1], of: m[2], en: m[3], at });
    else if (step && (m = line.match(/^- built: (\S+) < (\S+) \+ (\S+)$/))) step.built.push({ hu: m[1], of: m[2], by: m[3], at });
    else if (step && line.startsWith("- note: ")) step.note = line.slice(8);
    else bad(no, at, `can't read "${line}"`);
  });
  return steps;
}

const map = readMap(), known = new Map(), taught = new Set(), said = new Map(), all = [];   // known: spelling -> its map word
const learn = (hu, key) => tok(hu).forEach(t => { if (!known.has(t)) known.set(t, new Set()); known.get(t).add(key); });
const learnWord = w => { learn(w.hu, w.key); w.form.split(",").forEach(f => learn(f, w.key)); };
// Built Levels: the app's own words, with their taught forms (kérsz, tejet).
const { WORDS } = await import("../src/content/index.mjs"), keys = map.flatMap(wordsOf);
const keyOf = w => { const base = w.form ? WORDS.find(x => x.id === w.form) : null; if (base) return keyOf(base); const t = tok(w.hu); return keys.find(k => [k.hu, ...k.form.split(",")].some(f => tok(f).some(x => t.includes(x))))?.key; };
WORDS.forEach(w => { const key = keyOf(w); if (key) learn(w.hu, key); });
let last = null;
for (const level of map) {
  if (!fs.existsSync(path.join(DIR, `${level.no}.md`))) {   // no draft: a built Level, or one not written yet
    level.steps.forEach(s => { s.words.forEach(learnWord); if (s.kind === "p") taught.add(s.id); });
    if (all.length && level.stage > 2) break;
    continue;
  }
  const steps = readLesson(level.no), no = level.no;
  const plan = level.steps.map(s => `${s.kind} ${s.id}`).join(", "), have = steps.filter(s => "wp".includes(s.kind)).map(s => `${s.kind} ${s.id}`).join(", ");
  if (plan !== have) bad(no, `${no}.md`, `the map wants ${plan}; the draft has ${have}`);
  for (const s of steps) {
    const planned = level.steps.find(x => x.id === s.id);
    s.level = no; s.words = "wp".includes(s.kind) && planned ? planned.words : [];
    s.words.forEach(learnWord);
    if (s.kind === "p") taught.add(s.id);
    if (!"wp".includes(s.kind) && s.forms.length) bad(no, s.at, "a step with nothing new can't teach a form");
    for (const f of s.forms) { if (!known.has(f.of.toLowerCase())) bad(no, f.at, `"${f.of}" is not known yet`); else known.get(f.of.toLowerCase()).forEach(k => learn(f.hu, k)); }
    for (const b of s.built) {
      if (!known.has(b.of.toLowerCase())) bad(no, b.at, `"${b.of}" is not known yet`);
      else known.get(b.of.toLowerCase()).forEach(k => learn(b.hu, k));
      if (!taught.has(b.by)) bad(no, b.at, `the ending "${b.by}" is not taught yet`);
    }
    if (s.built.length > maxBuilt(level.stage)) bad(no, s.at, `${s.built.length} new word-and-ending forms, ${maxBuilt(level.stage)} at most`);
    const lines = [...s.said, ...s.heard];
    if (!lines.length) bad(no, s.at, "has no lines");
    s.uses = new Set();
    for (const l of lines) {
      const cold = tok(l.hu).filter(t => !known.has(t));
      if (cold.length) bad(no, l.at, `T1 not taught yet: ${cold.join(", ")} in "${l.hu}"`);
      tok(l.hu).forEach(t => known.get(t)?.forEach(k => s.uses.add(k)));
    }
    for (const w of s.words) if (!s.uses.has(w.key)) bad(no, s.at, `"${w.hu}" is new here but no line uses it`);
    for (const f of [...s.forms, ...s.built]) if (!lines.some(l => tok(l.hu).includes(f.hu.toLowerCase()))) bad(no, f.at, `"${f.hu}" is declared but no line uses it`);
    for (const l of s.said) { if (said.has(l.hu) && s.kind !== "c" && s.kind !== "b") bad(no, l.at, `"${l.hu}" was already said in ${said.get(l.hu)}`); said.set(l.hu, `${no} ${s.id}`); }
    all.push(s);
  }
  // T6 and T7, over each different line once
  const lines = [...new Map(steps.flatMap(s => s.said).map(l => [l.hu, l])).values()], mean = lines.reduce((a, l) => a + tok(l.hu).length, 0) / lines.length;
  const says = lines.filter(l => l.act === "say").length / lines.length;
  if (last && mean > last.mean + 0.5) bad(no, `${no}.md`, `T6 sentences grew from ${last.mean.toFixed(1)} to ${mean.toFixed(1)} words, half a word at most`);
  if (says < 1 / 3) bad(no, `${no}.md`, `T7 only ${Math.round(says * 100)}% answers or statements, a third at least`);
  last = { mean };
  if (!owed && (!only || only === no)) console.log(`${no} ${level.title}: ${steps.length} steps, ${wordsOf(level).length} new words, ${lines.length} lines, ${mean.toFixed(1)} words a line, ${Math.round(says * 100)}% answers or statements`);
}
// T3, as far as the drafts go. What can't be judged yet is owed by the next Level.
const owes = [];
all.forEach((s, i) => s.words.forEach(w => {
  const at = all.map((x, k) => k > i && x.uses.has(w.key) ? k - i : 0).filter(Boolean), left = all.length - 1 - i;
  if (left >= 3 && !at.some(a => a <= 3)) bad(s.level, s.at, `T3 "${w.hu}" does not come back within 3 steps`);
  if (left >= 10 && !at.some(a => a > 3 && a <= 10)) bad(s.level, s.at, `T3 "${w.hu}" does not come back in steps 4 to 10`);
  if (at.length < RETURNS) owes.push({ w, level: s.level, more: RETURNS - at.length });
}));
all.forEach((s, i) => { const five = all.slice(i, i + 5); if (five.length === 5 && five.every(x => "wp".includes(x.kind))) bad(s.level, s.at, "T5 five steps in a row bring something new"); });

if (owed) {
  const upTo = map.findIndex(l => l.no === only), rows = owes.filter(o => map.findIndex(l => l.no === o.level) <= upTo).sort((a, b) => b.more - a.more);
  console.log(`${rows.length} words still need ${rows.reduce((a, r) => a + r.more, 0)} more steps between them:\n${rows.map(r => `${r.w.hu} (${r.level}) ${r.more}`).join(", ")}`);
} else {
  const show = problems.filter(p => !only || p.level === only);
  if (show.length) { console.error(`\n${show.length} problems:\n${show.map(p => p.line).join("\n")}`); process.exit(1); }
  console.log("\nLessons OK");
}
