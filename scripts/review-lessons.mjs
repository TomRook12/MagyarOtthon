// The review gate for new Hungarian. The hungarian-teacher skill runs this; the app can't be built from a Level that has not passed.
//   node scripts/review-lessons.mjs                    which Levels need a review
//   node scripts/review-lessons.mjs spell 3.1          the spellchecker, over the lines (needs hunspell and hunspell-hu)
//   node scripts/review-lessons.mjs plant 3.1 DIR      a copy with up to six wrong lines, and the answers beside it, to test a reader with
//   node scripts/review-lessons.mjs pass 3.1 "teacher: 0 left; endings: 5 of 6 found, 0 left"     records the review
//   node scripts/review-lessons.mjs approve 4.1 4.2    Tom has read these reviewed Levels and said yes. Only then can they be built
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { drafted, englishOf, fingerprint, isApproved, isReviewed, lessonFile, readLesson, reviews, REVIEWS } from "./lesson-format.mjs";
import { readMap, wordsOf } from "./course-map.mjs";

const [cmd, no, ...rest] = process.argv.slice(2);
const FINE = new Set(["öccs", "brekeke"]);   // real words that the dictionary lacks

function hunspell(words) {
  const r = spawnSync("hunspell", ["-i", "utf-8", "-d", "hu_HU", "-l"], { input: words.join("\n"), encoding: "utf8", env: { ...process.env, LC_ALL: "C.UTF-8" } });
  if (r.error || r.status) { console.error("The spellchecker is missing. Run: apt-get install -y hunspell hunspell-hu"); process.exit(2); }
  return [...new Set(r.stdout.split("\n").filter(w => w && !FINE.has(w.toLowerCase())))];
}
// No Level is reviewed or approved before it passes the design rules, so a fault is found while it is still a draft.
function designOk(n, full) {
  const jobs = full ? [["design-check.mjs", ...n]] : [["check-lessons.mjs", n], ["check-lessons.mjs", "pace", n]];
  for (const [file, ...rest] of jobs) {
    const r = spawnSync(process.execPath, [fileURLToPath(new URL(file, import.meta.url)), ...rest], { encoding: "utf8", maxBuffer: 1 << 28 });
    if (r.status) { console.error(`${n} fails the design check, so it can't be recorded:\n${r.stdout}${r.stderr}`); process.exit(1); }
  }
}
const split = t => t.split(/[^\p{L}-]+/u).filter(w => w && !/^-/.test(w));
function spell(n) {
  const steps = readLesson(n), wrong = new Set(hunspell([...steps.flatMap(s => [...s.forms.map(f => f.hu), ...s.lines.flatMap(l => [l.hu, ...l.also])]), ...wordsOf(readMap().find(l => l.no === n)).map(w => w.hu)].flatMap(split)));
  return steps.flatMap(s => s.lines).flatMap(l => split(l.hu).filter(w => wrong.has(w)).map(w => `${l.at}: "${w}" is not a Hungarian word, in "${l.hu}"`));
}

// Wrong endings are what reviewers miss, and spelling finds the ones that aren't words. So each planted mistake is a real word that is wrong in its line.
const SLIPS = [["ban", "ba"], ["ben", "be"], ["ba", "ban"], ["be", "ben"], ["on", "ot"], ["en", "et"], ["át", "a"], ["ét", "e"], ["ot", ""], ["et", ""], ["t", ""], ["tam", "tál"], ["tem", "tél"], ["tál", "tam"], ["tél", "tem"],
  ["ott", "tam"], ["ok", "sz"], ["ek", "sz"], ["om", "ok"], ["em", "ek"], ["sz", "k"], ["d", "m"], ["m", "d"], ["om", "od"], ["em", "ed"], ["ból", "ban"], ["ből", "ben"], ["hoz", "ban"], ["hez", "ben"], ["nak", "k"], ["nek", "k"], ["ni", ""], ["k", ""], ["", "t"], ["", "k"]];
function plant(n, dir) {
  const lines = fs.readFileSync(lessonFile(n), "utf8").split("\n"), options = [];
  lines.forEach((l, i) => {
    const m = l.match(/^(- (?:tell|ask|say|heard|short|full)[^:]*: )(.+?)( = .+)$/);
    if (m) for (const w of split(m[2])) for (const [k, [a, b]] of SLIPS.entries())
      if (w.length > 3 && w.endsWith(a)) options.push({ line: i + 1, k, was: m[2], word: w, bad: w.slice(0, w.length - a.length) + b, head: m[1], rest: m[3] });
  });
  const wrong = new Set(hunspell(options.map(o => o.bad))), good = options.filter(o => !wrong.has(o.bad)), key = [];
  for (let k = 0; k < 400 && key.length < 6; k++) {
    const o = good[Math.floor((k * 0.61803 % 1) * good.length)];
    if (!o || key.some(x => x.line === o.line || x.k === o.k || x.word === o.word)) continue;
    key.push({ ...o, now: o.was.replace(o.word, o.bad) }); lines[o.line - 1] = o.head + key.at(-1).now + o.rest;
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${n}.md`), lines.join("\n"));
  fs.writeFileSync(path.join(dir, `${n}.answers.json`), JSON.stringify(key.map(({ line, was, now }) => ({ line, was, now })), null, 1));
  console.log(`${key.length} mistakes planted in ${path.join(dir, `${n}.md`)}. The answers are beside it: keep them from the reader.`);
}

if (cmd === "spell") {
  const found = (no ? [no] : drafted()).flatMap(spell);
  console.log(found.join("\n") || "Spelling OK"); process.exit(found.length ? 1 : 0);
} else if (cmd === "plant") plant(no, rest[0]);
else if (cmd === "pass") {
  const found = spell(no);
  if (found.length) { console.error(found.join("\n")); process.exit(1); }
  designOk(no);
  if (!rest[0]) { console.error('Say what was checked: pass 3.1 "teacher: ...; endings: ..."'); process.exit(1); }
  const all = { ...reviews(), [no]: { fingerprint: fingerprint(no), date: new Date().toISOString().slice(0, 10), by: "AI", what: rest.join(" "), ...(isApproved(no) ? { approved: reviews()[no].approved, read: reviews()[no].read } : {}) } };
  fs.writeFileSync(REVIEWS, JSON.stringify(Object.fromEntries(drafted().filter(n => all[n]).map(n => [n, all[n]])), null, 1) + "\n");
  console.log(`${no} recorded as reviewed`);
} else if (cmd === "approve") {
  const nos = [no, ...rest], late = nos.filter(n => !isReviewed(n));
  if (late.length) { console.error(`${late.join(", ")}: not reviewed since the last change`); process.exit(1); }
  designOk(nos, true);
  const all = reviews();
  for (const n of nos) Object.assign(all[n], { approved: new Date().toISOString().slice(0, 10), read: englishOf(n) });
  fs.writeFileSync(REVIEWS, JSON.stringify(all, null, 1) + "\n");
  console.log(`${nos.join(", ")} recorded as approved by Tom`);
} else {
  const due = drafted().filter(n => !isReviewed(n));
  console.log(due.length ? `Need a review by the hungarian-teacher skill: ${due.join(", ")}` : "Every Level's Hungarian has been reviewed"); process.exit(due.length ? 1 : 0);
}
