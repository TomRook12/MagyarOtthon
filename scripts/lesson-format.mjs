// Reads a lesson draft (docs/curriculum/lessons/N.N.md). The format is described in the lesson-builder skill.
// Used by check-lessons.mjs, review-lessons.mjs and build-lessons.mjs, so there is one reader for all three.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const DIR = process.env.LESSONS || path.join(path.dirname(fileURLToPath(import.meta.url)), "../docs/curriculum/lessons");
export const REVIEWS = path.join(DIR, "reviews.json");
export const lessonFile = no => path.join(DIR, `${no}.md`);
export const drafted = () => fs.readdirSync(DIR).filter(f => /^\d+\.\d+\.md$/.test(f)).map(f => f.slice(0, -3)).sort((a, b) => a.split(".")[0] - b.split(".")[0] || a.split(".")[1] - b.split(".")[1]);
export const tok = t => t.toLowerCase().replace(/[!?.,„”"–:;]/g, " ").split(/\s+/).filter(Boolean);

// Agreed figures by Stage: docs/specs/stages-4-to-8-groundwork.md. `mean` is a target for the end of the Stage, so it is only shown.
const FIGURES = { 4: { line: 10, turns: [5, 7], story: [7, 12], mean: 5.8 }, 5: { line: 11, turns: [5, 8], story: [8, 14], mean: 6.5 }, 6: { line: 12, turns: [6, 8], story: [10, 16], mean: 7.3 },
  7: { line: 13, turns: [6, 10], story: [10, 16], mean: 8 }, 8: { line: 14, turns: [8, 10], story: [10, 18], mean: 8.5 } };
export const figures = stage => FIGURES[stage] || { line: Infinity, turns: [5, 7], story: [7, 12] };

// "Az#2 a fiú" uses the second word spelt "az" (that), as the map marks it. Gives { place in the line: "2" }.
const senses = hu => Object.fromEntries(hu.split(/\s+/).flatMap((t, i) => { const m = t.match(/#(\d)/); return m ? [[i, m[1]]] : []; }));

// "Itt a tej! = Here's the milk! @done # Half of it goes down in one go."  @ is the picture's frame, # a remark shown after the reply.
export function readLesson(no, bad = () => {}) {
  const steps = [];
  fs.readFileSync(lessonFile(no), "utf8").split("\n").forEach((line, i) => {
    const at = `${no}.md:${i + 1}`, step = steps.at(-1);
    if (!line.trim() || line.startsWith("# ") || line.startsWith("> ")) return;
    const head = line.match(/^## ([wpxmctbo]) ([a-z0-9-]+) \| (.+?) \| (\S+)$/);
    if (head) return void steps.push({ kind: head[1], id: head[2], title: head[3], topic: head[4], lines: [], forms: [], built: [], questions: [], pairs: [], gaps: [], at });
    if (!step) return bad(at, "a line before the first step");
    let m;
    if ((m = line.match(/^- (tell|ask|say|heard|short|full)(?: \[([^\]]+)\])?: (.+?) = (.+?)(?: @([a-z]+))?(?: # (.+))?$/))) step.lines.push({ act: m[1], who: m[2], hu: m[3].replace(/#\d/g, ""), sense: senses(m[3]), en: m[4], frame: m[5], note: m[6], also: [], at });
    else if ((m = line.match(/^- also: (.+)$/))) step.lines.length ? step.lines.at(-1).also.push(m[1]) : bad(at, "`also` needs a line above it");
    else if ((m = line.match(/^- form: (\S+) < ([^\s#]+)(?:#(\d))? = (.+)$/))) step.forms.push({ hu: m[1], of: m[2], twin: m[3], en: m[4], at });
    else if ((m = line.match(/^- built: (\S+) < ([^\s#]+)(?:#(\d))? \+ (\S+)$/))) step.built.push({ hu: m[1], of: m[2], twin: m[3], by: m[4], at });
    else if ((m = line.match(/^- question: (.+?) = (.+)$/))) step.questions.push({ q: m[1], answers: m[2].split(" / ") });
    else if ((m = line.match(/^- gap: (\S+) \/ (.+)$/))) step.gaps.push([m[1], m[2].split(" / ")]);   // the small word to leave out, and wrong choices
    else if ((m = line.match(/^- pair: (.+?) > (.+)$/))) step.pairs.push([m[1], m[2]]);
    else if ((m = line.match(/^- lean: (.+)$/))) step.lean = m[1].split(" / ");   // Your own words: known words to lean on
    else if ((m = line.match(/^- keys: (.+)$/))) step.keys = m[1].split(" / ");   // Story: known words to retell it with
    else if ((m = line.match(/^- scene: (\S+)(?: @([a-z]+))?$/))) { step.scene = m[1]; step.frame = m[2]; }   // the frame is for a lesson with no lines on the picture: w, p, x, b
    else if ((m = line.match(/^- (note|intro|sub|place|prompt|tonight): (.+)$/))) step[m[1]] = m[2];
    else bad(at, `can't read "${line}"`);
  });
  // `short` and `full` are the two model answers of "Your own words": heard, never asked for.
  const HEARD = ["heard", "short", "full"];
  for (const s of steps) { s.said = s.lines.filter(l => !HEARD.includes(l.act)); s.heard = s.lines.filter(l => HEARD.includes(l.act)); }
  return steps;
}
// A chat as turns: each heard line with the replies under it.
export const turnsOf = step => step.lines.reduce((t, l) => { if (l.act === "heard") t.push({ says: l, replies: [] }); else t.at(-1)?.replies.push(l); return t; }, []);

// To say at home after a chat: up to four short replies (five words or fewer), one from each turn, questions and requests first.
// Later Stages have few that short, so the shortest replies of other turns make it up to three. `- tonight: none` leaves it out (grief, 8.7).
export function tonightOf(step) {
  if (step.tonight === "none") return [];
  const says = l => l.act === "say", size = l => tok(l.hu).length, once = new Set();
  const turns = turnsOf(step).filter(t => t.replies.length);
  const picks = turns.map(t => t.replies.filter(r => size(r) <= 5).sort((a, b) => says(a) - says(b))[0]).filter(Boolean).sort((a, b) => says(a) - says(b))
    .filter(l => !once.has(l.hu) && once.add(l.hu)).slice(0, 4);
  const more = turns.filter(t => !t.replies.some(r => picks.includes(r))).map(t => [...t.replies].sort((a, b) => size(a) - size(b))[0]).sort((a, b) => size(a) - size(b));
  for (const l of more) if (picks.length < 3 && !once.has(l.hu)) { once.add(l.hu); picks.push(l); }
  return picks;
}

// Everything a reviewer judges: the Hungarian, its English, and the notes about it. A change here makes the review out of date.
export function fingerprint(no) {
  const text = readLesson(no).flatMap(s => [s.note || "", ...s.forms.map(f => `${f.hu}=${f.en}`), ...s.lines.flatMap(l => [`${l.hu}=${l.en}`, ...l.also])]);
  return crypto.createHash("sha256").update(text.join("\n")).digest("hex").slice(0, 16);
}
export const reviews = () => fs.existsSync(REVIEWS) ? JSON.parse(fs.readFileSync(REVIEWS, "utf8")) : {};
// Tom has read the English and said yes. Only then does a Level go into the app. If the English changes, he has to read it again.
export const englishOf = no => crypto.createHash("sha256").update(readLesson(no).flatMap(s => s.lines.map(l => l.en)).join("\n")).digest("hex").slice(0, 16);
export const isApproved = no => { const r = reviews()[no]; return !!r?.approved && r.read === englishOf(no); };
export const isReviewed = no => reviews()[no]?.fingerprint === fingerprint(no);
