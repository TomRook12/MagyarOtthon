// The course map: every word and pattern of the eight Stages, and the step that teaches it.
// The map is docs/curriculum/course-map/stage-N.md. This file only reads it.
//   node scripts/course-map.mjs                 check the map, and that the built lessons match it
//   node scripts/course-map.mjs level 3.2       what a Level teaches, and what it must bring back
//   node scripts/course-map.mjs find mosogat    where a word lives
//   node scripts/course-map.mjs known 3.2       every word taught before that Level
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = process.env.COURSE_MAP || path.join(ROOT, "docs/curriculum/course-map");
const MAX_SET = 7, MAX_EXTRA = 3, NOTHING_NEW = 4, REVISION = 12;   // a Level has a Mix after two of its steps, a Chat and a Story
const problems = [];
const bad = (where, text) => problems.push(`${where}: ${text}`);

// "kenyér (kenyeret)=bread": the word, the form it is first taught in, the English. "#2" marks a second word spelt the same.
// "rajzol (rajzolok=I draw)=draw" also gives the English of that first form.
function readWords(text, at) {
  return text.split(";").map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^([^=(]+?)(?:\s*\(([^)]*)\))?=(.+)$/);
    if (!m) { bad(at, `can't read "${s}"`); return null; }
    return { key: m[1].trim(), hu: m[1].trim().replace(/#\d$/, ""), form: (m[2] || "").replace(/=[^,)]*/g, ""), formEn: (m[2] || "").split(",").map(f => f.split("=")[1]?.trim() || ""), en: m[3].trim() };
  }).filter(Boolean);
}

export function readMap(dir = DIR) {
  const levels = [];
  for (let stage = 1; stage <= 8; stage++) {
    const file = path.join(dir, `stage-${stage}.md`);
    let level = null;
    fs.readFileSync(file, "utf8").split("\n").forEach((line, i) => {
      const at = `stage-${stage}.md:${i + 1}`;
      if (line.startsWith("## ")) {
        const m = line.match(/^## (\d+\.\d+) ([a-z0-9-]+) \| (.+?) \| (.+)$/);
        if (!m) return bad(at, "a Level heading is: ## 3.1 id | Title | topic");
        level = { no: m[1], id: m[2], title: m[3], topic: m[4], stage, can: "", steps: [], chats: [], stories: [], at };
        levels.push(level);
      } else if (line.startsWith("Can: ")) level.can = line.slice(5);
      else if (line.startsWith("- ") && level) {
        const step = line.match(/^- ([wp]) (\S+) \| (.+?) \| (.+)$/);
        const last = level.steps.at(-1);
        if (step?.[1] === "w") level.steps.push({ kind: "w", id: step[2], title: step[3], words: readWords(step[4], at), at });
        else if (step) level.steps.push({ kind: "p", id: step[2], title: step[3], example: step[4], words: [], at });
        else if (line.startsWith("- extra: ")) {
          if (last?.kind !== "p" || last.words.length) bad(at, "extra words belong right under the pattern that brings them in");
          else last.words = readWords(line.slice(9), at);
        }
        else if (line.startsWith("- chat: ")) level.chats.push(line.slice(8));
        else if (line.startsWith("- story: ")) level.stories.push(line.slice(9));
        else if (line === "- revision") level.revision = true;   // a Level that teaches nothing new and only brings words back
        else if (!line.startsWith("- sounds: ")) bad(at, `can't read "${line}"`);
      } else if (level && line.trim()) bad(at, `can't read "${line}"`);
    });
  }
  return levels;
}
export const wordsOf = level => level.steps.flatMap(s => s.words);
// Built Levels are counted elsewhere, so this is for planning: the new steps, and four with nothing new.
export const stepCount = level => level.revision ? REVISION : level.steps.length + NOTHING_NEW;

function check(levels) {
  const seen = new Map(), ids = new Map();
  for (const l of levels) {
    if (ids.has(l.id)) bad(l.at, `Level id "${l.id}" is used twice`);
    ids.set(l.id, l.no);
    if (!l.can) bad(l.at, "no Can line");
    const planned = l.stage > 2;
    if (planned && (!l.chats.length || !l.stories.length)) bad(l.at, "needs a chat and a story");
    if (l.revision && l.steps.length) bad(l.at, "a revision Level can't teach anything new");
    if (planned && !l.revision && l.steps.filter(s => s.kind === "p").length < 2) bad(l.at, "needs two patterns or more");
    for (const s of l.steps) {
      if (ids.has(`step ${s.id}`)) bad(s.at, `step id "${s.id}" is used twice`);
      ids.set(`step ${s.id}`, l.no);
      const max = s.kind === "w" ? MAX_SET : MAX_EXTRA;
      if (s.words.length > max) bad(s.at, `${s.words.length} words, ${max} at most`);
      if (s.kind === "p" && !/^.+=.+$/.test(s.example)) bad(s.at, "a pattern needs an example and its English");
      for (const w of s.words) {
        if (seen.has(w.key)) bad(s.at, `"${w.key}" is already taught in ${seen.get(w.key)}`);
        else seen.set(w.key, `${l.no} ${s.id}`);
      }
    }
  }
  return seen;
}

// The lessons already in src/content must sit where the map says.
async function checkBuilt(levels) {
  const c = await import(path.join(ROOT, "src/content/index.mjs"));
  const kinds = { w: "word lesson", p: "pattern" };
  let from = -1;
  for (const built of c.LEVELS) {
    const at = levels.findIndex(l => l.id === built.id);
    if (at < 0) { bad(`Level ${built.id}`, "is built but not in the map"); continue; }
    if (at < from) bad(`Level ${built.id}`, "is built out of the map's order");
    from = at;
    const want = levels[at].steps.map(s => `${s.kind} ${s.id}`);
    const have = built.steps.filter(([k]) => kinds[k]).map(([k, id]) => `${k} ${id}`);
    if (want.join() !== have.join()) bad(`Level ${built.id}`, `the map has ${want.join(", ")} but the app has ${have.join(", ")}`);
    for (const [k, id] of built.steps) {
      if (k !== "w") continue;
      const lesson = c.WORD_LESSONS.find(x => x.id === id), plan = levels[at].steps.find(s => s.id === id);
      if (lesson && plan && lesson.words.length !== plan.words.length && !same(lesson, plan, c)) bad(`word lesson ${id}`, `the map has ${plan.words.length} words, the app ${lesson.words.length}`);
    }
  }
}
// Stage 1 teaches some words in two forms (megyek, megyünk), and brings a few back in a later lesson.
// Every word in the app's lesson must be a word or a taught form somewhere in the map.
let forms;
function same(lesson, plan, c) {
  forms ||= new Set(readMap().flatMap(wordsOf).flatMap(w => [w.hu, ...w.form.split(",")]).map(x => x.trim().toLowerCase()).filter(Boolean));
  const loose = x => [...forms].some(f => f === x || f.split(" ").includes(x) || x.split(" ").includes(f));
  const lost = lesson.words.map(id => c.WORDS.find(w => w.id === id)).filter(w => !loose(w.hu.toLowerCase()));
  lost.forEach(w => bad(`word lesson ${lesson.id}`, `"${w.hu}" is not in the map`));
  return true;
}

// Is there room to bring every word back? Rule T3: 8 later steps by the end of the next Stage. Measured on Stage 4, which kept the rule:
// a new word comes back about 3 times in its own Stage, so the next Stage owes about 5, and a line of n words can carry 0.38n returning recent words.
const LINE = { 3: 4.6, 4: 5.8, 5: 6.2, 6: 7, 7: 7.5, 8: 8 }, OWN = 3, PER_WORD = 0.38, MAX_LINES = 9.5;
export function roomOf(levels, n) {
  const ls = levels.filter(l => l.stage === n), was = levels.filter(l => l.stage === n - 1).flatMap(wordsOf).length, now = ls.flatMap(wordsOf).length;
  const steps = ls.reduce((a, l) => a + stepCount(l), 0), returns = (8 - OWN) * was + OWN * now, lines = returns / (PER_WORD * LINE[n]) / steps;
  return { lines, share: Math.ceil((8 - OWN) * was / ls.length) };
}

const list = ws => ws.map(w => `${w.hu}${w.form ? ` (${w.form})` : ""} = ${w.en}`).join("; ");
async function main() {
  const [cmd, arg] = process.argv.slice(2), levels = readMap();
  if (cmd === "level" || cmd === "known") {
    const i = levels.findIndex(l => l.no === arg || l.id === arg);
    if (i < 0) { console.error(`No Level ${arg}. Try: ${levels.map(l => l.no).join(" ")}`); process.exit(1); }
    const l = levels[i], before = levels.slice(0, i);
    if (cmd === "known") return console.log(before.map(b => `${b.no} ${b.title}: ${wordsOf(b).map(w => w.form ? `${w.hu} (${w.form})` : w.hu).join(", ")}`).join("\n"));
    console.log(`${l.no} ${l.title}  [id ${l.id}, topic ${l.topic}]\nBy the end you can: ${l.can}\nKnown so far: ${before.flatMap(wordsOf).length} words\n`);
    for (const s of l.steps) console.log(s.kind === "w" ? `WORDS   ${s.id} "${s.title}": ${list(s.words)}` : `PATTERN ${s.id} "${s.title}": ${s.example}${s.words.length ? `  brings in ${list(s.words)}` : ""}`);
    console.log(`CHAT    ${l.chats.join(" / ")}\nSTORY   ${l.stories.join(" / ")}`);
    const back = before.slice(-2);
    console.log(`\nBring back, from the two Levels before:`);
    back.forEach(b => console.log(`  ${b.no}: ${wordsOf(b).map(w => w.hu).join(", ")}\n       patterns: ${b.steps.filter(s => s.kind === "p").map(s => s.example.split("=")[0]).join(" ")}`));
    const old = before.filter(b => b.stage === l.stage - 1).at((levels.slice(0, i).filter(b => b.stage === l.stage).length) % Math.max(1, before.filter(b => b.stage === l.stage - 1).length));
    if (old && !back.includes(old)) console.log(`And one from the Stage before, ${old.no} ${old.title}: ${wordsOf(old).map(w => w.hu).join(", ")}`);
    return;
  }
  if (cmd === "find") {
    const q = (arg || "").toLowerCase();
    const hits = levels.flatMap(l => l.steps.flatMap(s => s.words.filter(w => [w.hu, w.form, w.en].some(x => x.toLowerCase().includes(q))).map(w => `${l.no} ${s.id}: ${list([w])}`)));
    return console.log(hits.join("\n") || `"${arg}" is not in the map`);
  }
  check(levels);
  await checkBuilt(levels);
  const total = { words: 0, patterns: 0 };
  for (let n = 1; n <= 8; n++) {
    const ls = levels.filter(l => l.stage === n), words = ls.flatMap(wordsOf).length, patterns = ls.flatMap(l => l.steps).filter(s => s.kind === "p").length;
    total.words += words; total.patterns += patterns;
    console.log(`Stage ${n}: ${ls.length} Levels, ${words} new words (${total.words} in all), ${patterns} patterns${n > 2 ? `, about ${ls.reduce((a, l) => a + stepCount(l), 0)} steps` : ""}`);
  }
  console.log("");
  for (let n = 3; n <= 8; n++) {
    const { lines, share } = roomOf(levels, n);
    console.log(`Room in Stage ${n}: ${lines.toFixed(1)} lines a step to bring every word back (${MAX_LINES} at most), and each Level owes the Stage before about ${share} returns`);
    if (lines > MAX_LINES) bad(`Stage ${n}`, `needs ${lines.toFixed(1)} lines a step to bring its words back, ${MAX_LINES} at most: teach fewer words, or add a Level`);
  }
  if (problems.length) { console.error(`\n${problems.length} problems:\n${problems.join("\n")}`); process.exit(1); }
  console.log("\nCourse map OK");
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
