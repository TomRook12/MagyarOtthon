// The review gate for new Hungarian. The hungarian-teacher skill runs this; the app can't be built from a Level that has not passed.
//   node scripts/review-lessons.mjs                    which Levels need a review
//   node scripts/review-lessons.mjs spell 3.1          the spellchecker, over the lines (needs hunspell and hunspell-hu)
//   node scripts/review-lessons.mjs plant 3.1 DIR      a copy with six wrong lines, and the answers beside it, to test a reviewer with
//   node scripts/review-lessons.mjs pass 3.1 "teacher: 0 left; endings: 5 of 6 found, 0 left"     records the review
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { drafted, fingerprint, isReviewed, lessonFile, readLesson, reviews, REVIEWS } from "./lesson-format.mjs";
import { readMap, wordsOf } from "./course-map.mjs";

const [cmd, no, ...rest] = process.argv.slice(2);
const FINE = new Set(["öccs"]);   // real words that the dictionary lacks

function hunspell(words) {
  const r = spawnSync("hunspell", ["-i", "utf-8", "-d", "hu_HU", "-l"], { input: words.join("\n"), encoding: "utf8", env: { ...process.env, LC_ALL: "C.UTF-8" } });
  if (r.error || r.status) { console.error("The spellchecker is missing. Run: apt-get install -y hunspell hunspell-hu"); process.exit(2); }
  return [...new Set(r.stdout.split("\n").filter(w => w && !FINE.has(w.toLowerCase())))];
}
const split = t => t.split(/[^\p{L}-]+/u).filter(w => w && !/^-/.test(w));
function spell(n) {
  const steps = readLesson(n), wrong = new Set(hunspell([...steps.flatMap(s => [...s.forms.map(f => f.hu), ...s.lines.flatMap(l => [l.hu, ...l.also])]), ...wordsOf(readMap().find(l => l.no === n)).map(w => w.hu)].flatMap(split)));
  return steps.flatMap(s => s.lines).flatMap(l => split(l.hu).filter(w => wrong.has(w)).map(w => `${l.at}: "${w}" is not a Hungarian word, in "${l.hu}"`));
}

// Wrong endings are what reviewers miss, so that is what is planted: real-looking words, each wrong in its sentence.
const SLIPS = [[/([a-zé]+)tam\b/i, "$1tem"], [/([a-zé]+)ttem\b/i, "$1ttam"], [/ban\b/, "ben"], [/ben\b/, "ban"], [/ba\b/, "ban"], [/be\b/, "ben"], [/ot\b/, "ok"], [/et\b/, "ek"], [/át\b/, "a"], [/ek\b/, "ok"], [/om\b/, "em"], [/em\b/, "am"], [/sz\b/, "k"], [/ál\b/, "él"], [/on\b/, "en"], [/él\b/, "ál"], [/od\b/, "om"]];
function plant(n, dir) {
  const lines = fs.readFileSync(lessonFile(n), "utf8").split("\n"), at = lines.map((l, i) => /^- (tell|ask|say|heard)/.test(l) ? i : -1).filter(i => i >= 0), key = [];
  for (let k = 0, used = new Set(); k < 200 && key.length < 6; k++) {
    const i = at[Math.floor((k * 0.61803 % 1) * at.length)], cut = lines[i].indexOf(" = "), [hu, rest] = [lines[i].slice(0, cut), lines[i].slice(cut)];
    const slip = SLIPS.map(([a, b], j) => [j, hu.replace(a, b)]).find(([j, x]) => x !== hu && !used.has(j));
    if (!slip || key.some(x => x.line === i + 1)) continue;
    used.add(slip[0]); key.push({ line: i + 1, was: hu, now: slip[1] }); lines[i] = slip[1] + rest;
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${n}.md`), lines.join("\n"));
  fs.writeFileSync(path.join(dir, `${n}.answers.json`), JSON.stringify(key, null, 1));
  console.log(`${key.length} mistakes planted in ${path.join(dir, `${n}.md`)}`);
}

if (cmd === "spell") {
  const found = (no ? [no] : drafted()).flatMap(spell);
  console.log(found.join("\n") || "Spelling OK"); process.exit(found.length ? 1 : 0);
} else if (cmd === "plant") plant(no, rest[0]);
else if (cmd === "pass") {
  const found = spell(no);
  if (found.length) { console.error(found.join("\n")); process.exit(1); }
  if (!rest[0]) { console.error('Say what was checked: pass 3.1 "teacher: ...; endings: ..."'); process.exit(1); }
  const all = { ...reviews(), [no]: { fingerprint: fingerprint(no), date: new Date().toISOString().slice(0, 10), by: "AI", what: rest.join(" ") } };
  fs.writeFileSync(REVIEWS, JSON.stringify(Object.fromEntries(drafted().filter(n => all[n]).map(n => [n, all[n]])), null, 1) + "\n");
  console.log(`${no} recorded as reviewed`);
} else {
  const due = drafted().filter(n => !isReviewed(n));
  console.log(due.length ? `Need a review by the hungarian-teacher skill: ${due.join(", ")}` : "Every Level's Hungarian has been reviewed"); process.exit(due.length ? 1 : 0);
}
