#!/usr/bin/env node
// Curriculum shape validator. Checks that lesson content climbs the rung ladder
// gradually and that the lexical spine actually threads through the track.
//
//   npm run validate:curriculum            # all tracks with a spine defined
//   npm run validate:curriculum -- --track bath-time
//   npm run validate:curriculum -- --verbose
//
// Exits non-zero if any rule fails. No dependencies.

import fs from "fs";
import path from "path";
import os from "os";
import { spawnSync } from "child_process";
import { PICTURES } from "../src/shared/pictures.mjs";
import { WORD_PICTURES } from "../src/shared/word-pictures.mjs";
import { readMap } from "./course-map.mjs";
import { figures } from "./lesson-format.mjs";
import { fileURLToPath, pathToFileURL } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/curriculum.config.json"), "utf8"));
const args = process.argv.slice(2);
const only = args.includes("--track") ? args[args.indexOf("--track") + 1] : null;
const verbose = args.includes("--verbose");
// --design: scripts/design-check.mjs runs the same rules on drafts, in a trial copy of src/. Only what can't exist yet is left out: clips (P6) and approval (P9).
const design = args.includes("--design"), SRC = design ? process.env.TRIAL_SRC : path.join(ROOT, "src");

// LESSONS and the question engine both live in App.jsx above the STYLES banner,
// which is JSX-free. We import the real generateQuestions rather than modelling what
// it does — R10 below depends on exercising the actual code path. The Path's content is in
// src/content/, and the shared lesson parts (src/shared/*.mjs) that App.jsx imports above the
// banner are plain modules too. The copy is written to a temporary file that imports them from there.
const LOGIC = ["LESSONS", "generateQuestions", "QUESTION_TYPES", "getLine", "sayLines", "buildQueue", "requeueMissed", "suggestMoment",
  "buildWordLesson", "plainTokens", "sceneEndings", "getSoundWord", "buildSoundLesson", "cutWord",
  "buildPattern", "buildMix", "endingSteps", "replyTiles", "saysIt", "wordSpots", "getDuePractice", "scheduleLine", "creditWords", "wordsIn", "addDays", "BANK"];
async function loadApp() {
  const src = fs.readFileSync(path.join(SRC, "App.jsx"), "utf8");
  const url = pathToFileURL(path.join(SRC, "content/index.mjs")).href;
  // Every relative import above the banner (content and shared parts) is pointed at its real file.
  const logic = src.split("// ─── STYLES")[0].replace(/^import .* from "react(-dom)?";$/gm, "")
    .replace(/from "\.\/([^"]+)"/g, (_, rel) => `from ${JSON.stringify(pathToFileURL(path.join(SRC, rel)).href)}`);
  const stub = "const useState=()=>[],useEffect=()=>{},useCallback=f=>f,useMemo=f=>f,useRef=()=>({});" +
               "const localStorage={getItem:()=>null,setItem:()=>{}};";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "magyar-validate-"));
  const file = path.join(dir, "app.mjs");
  fs.writeFileSync(file, `${stub}\n${logic}\nexport {${LOGIC.join(", ")}};`);
  try { return { ...await import(url), ...await import(pathToFileURL(file).href) }; }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

// Deterministic PRNG so R10 gives the same answer on every run and in CI.
function withSeededRandom(seed, fn) {
  const real = Math.random;
  let s = seed >>> 0;
  Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  try { return fn(); } finally { Math.random = real; }
}

// R10 — actually generate quizzes for this lesson and see which types come out.
// A declared type that never appears is dead weight: the generator declines it every
// time (genReconstruct needs 3-7 words, genFill needs 2+, genMatch needs 4 phrases),
// and the lesson silently runs on fewer types than it claims.
const GENERATION_RUNS = 120;
function observedTypes(generateQuestions, lesson) {
  const seen = new Map();
  withSeededRandom(20260821, () => {
    for (let i = 0; i < GENERATION_RUNS; i++)
      for (const q of generateQuestions(lesson, [], true, 15, lesson.phrases))
        seen.set(q.type, (seen.get(q.type) || 0) + 1);
  });
  return seen;
}

const norm = s => s.toLowerCase().replace(/[!?.,:;"'…—–]/g, " ").replace(/\s+/g, " ").trim();
const tokens = s => norm(s).split(" ").filter(Boolean);

// Map a surface form back to its spine lexeme, so "kezed" counts as "kéz".
function lexemeIndex(spine) {
  const idx = new Map();
  for (const [lex, forms] of Object.entries(spine))
    for (const f of forms) for (const t of tokens(f)) if (!idx.has(t)) idx.set(t, lex);
  return idx;
}

const problems = [];
const note = (lessonId, rule, msg) => problems.push({ lessonId, rule, msg });

function validateTrack(trackId, lessons, spine) {
  const idx = lexemeIndex(spine);
  const lex = t => idx.get(t) || t;          // spine lexeme, else the token itself
  const ordered = [...lessons].sort((a, b) => a.id - b.id);

  const taught = new Set();                   // lexemes seen in earlier lessons
  const lessonsPerLexeme = new Map();         // spine lexeme -> [lessonId]
  const maxRungPerLexeme = new Map();
  let prevRung = null;

  console.log(`\n── ${trackId} — ${ordered.length} lessons ──`);

  for (const l of ordered) {
    const rung = l.rung;
    const R = cfg.rungs[String(rung)];

    // A missing rung fails R1 but must not mask the spine checks below.
    const rungOK = Boolean(rung && R);
    if (!rungOK) note(l.id, "R1", `missing or invalid \`rung\` (got ${JSON.stringify(rung)})`);

    // R2 — rung climbs by at most one and never falls back
    if (rungOK && prevRung !== null) {
      if (rung < prevRung) note(l.id, "R2", `rung drops ${prevRung} → ${rung}`);
      else if (rung > prevRung + 1) note(l.id, "R2", `rung jumps ${prevRung} → ${rung} (max +1 per lesson)`);
    }
    if (rungOK) prevRung = rung;

    // R8 — rung must sit inside the band's allowed range
    const [lo, hi] = cfg.bandRungs[l.band] || [];
    if (rungOK && lo !== undefined && (rung < lo || rung > hi))
      note(l.id, "R8", `rung ${rung} outside ${l.band} range ${lo}–${hi}`);

    // R3 — phrase length must match the rung
    for (const p of l.phrases) {
      const n = tokens(p.hu).length;
      if (rungOK && (n < R.minTokens || n > R.maxTokens))
        note(l.id, "R3", `"${p.hu}" is ${n} token(s); rung ${rung} (${R.name}) allows ${R.minTokens}–${R.maxTokens}`);
    }

    // R10 — every declared type must actually survive generation
    let producedTypes = "—";
    if ((l.types || []).length) {
      const seen = observedTypes(generateQuestions, l);
      const subs = cfg.typeSubstitutions || {};
      for (const t of l.types) {
        const accepted = subs[t] || [t];
        if (!accepted.some(a => seen.has(a))) {
          const got = [...seen.entries()].map(([k, v]) => `${k}×${v}`).join(", ") || "nothing";
          note(l.id, "R10", `type "${t}" never generated in ${GENERATION_RUNS} quizzes — the generator declines every phrase. Produced: ${got}`);
        }
      }
      producedTypes = [...seen.keys()].sort().join(",");
    }

    // R9 — declared question types must be buildable at this rung
    const allowed = cfg.rungTypes[String(rung)] || [];
    if (rungOK) for (const t of (l.types || []))
      if (!allowed.includes(t))
        note(l.id, "R9", `type "${t}" not allowed at rung ${rung} (${R.name}); allowed: ${allowed.join(", ")}`);

    // R4/R5 — carry-over and new-lexeme budget
    const lexemes = [...new Set(l.phrases.flatMap(p => tokens(p.hu)).map(lex))];
    const known = lexemes.filter(x => taught.has(x));
    const fresh = lexemes.filter(x => !taught.has(x));
    const carry = lexemes.length ? known.length / lexemes.length : 1;

    if (rungOK && carry < R.minCarryOver)
      note(l.id, "R4", `carry-over ${Math.round(carry * 100)}% below rung ${rung} floor ${Math.round(R.minCarryOver * 100)}% — teach these earlier, do NOT pad this lesson` +
        ` — new: ${fresh.join(", ")}`);
    if (rungOK && fresh.length > R.newLexemeBudget)
      note(l.id, "R5", `${fresh.length} new lexemes, budget ${R.newLexemeBudget} — ${fresh.join(", ")}`);

    if (verbose)
      console.log(`  ${String(l.id).padStart(2)} r${rung ?? "?"} ${String(Math.round(carry * 100) + "%").padStart(4)} carry` +
        `  +${String(fresh.length).padStart(2)} new  ${producedTypes.padEnd(46)} ${l.title}`);

    for (const x of lexemes) {
      if (!(x in spine)) continue;
      if (!lessonsPerLexeme.has(x)) lessonsPerLexeme.set(x, []);
      lessonsPerLexeme.get(x).push(l.id);
      maxRungPerLexeme.set(x, Math.max(maxRungPerLexeme.get(x) || 0, rung || 0));
    }
    lexemes.forEach(x => taught.add(x));
  }

  // R6/R7 — the spine must actually thread through
  const { minLessonsPerLexeme, minRungForMaturity } = cfg.spineRules;
  for (const lexeme of Object.keys(spine)) {
    const appearances = lessonsPerLexeme.get(lexeme) || [];
    if (appearances.length === 0)
      note("—", "R6", `spine lexeme "${lexeme}" never appears in any lesson`);
    else if (appearances.length < minLessonsPerLexeme)
      note("—", "R6", `spine lexeme "${lexeme}" appears in only ${appearances.length} lesson(s) [${appearances}], needs ${minLessonsPerLexeme}`);
    if (appearances.length && (maxRungPerLexeme.get(lexeme) || 0) < minRungForMaturity)
      note("—", "R7", `spine lexeme "${lexeme}" never reaches rung ${minRungForMaturity} — taught but never used in a sentence`);
  }
}

const { LESSONS, generateQuestions, MOMENTS, QUESTION_TYPES, getLine, sayLines, buildQueue, requeueMissed, suggestMoment, WORDS, SHAPES, WORD_LESSONS, LEVELS, buildWordLesson, plainTokens, sceneEndings, SOUND_WORDS, SOUND_LESSONS, getSoundWord, buildSoundLesson, cutWord , SENTENCES, PATTERNS, MIXES, CHATS, STORIES, TALKS, THREADS, STAGES, buildPattern, buildMix, replyTiles, saysIt, wordSpots, getDuePractice, scheduleLine, creditWords, wordsIn, addDays, BANK } = await loadApp();
const tracks = Object.keys(cfg.tracks).filter(t => !only || t === only);
if (only && !tracks.length) { console.error(`No spine defined for track "${only}"`); process.exit(2); }

for (const t of tracks) {
  const lessons = LESSONS.filter(l => l.trackId === t);
  if (!lessons.length) { console.log(`\n── ${t} — no lessons yet, skipped ──`); continue; }
  validateTrack(t, lessons, cfg.tracks[t].spine);
}


// ── Moments (MOMENTS[] in App.jsx): the "Say it tonight" scenes ──
// Frames are the pictures, lines are what is said. Every rule below is a plain check on the data,
// so a broken scene fails here before it reaches a phone.
const MOMENT_RULES = {
  M1: "ids unique (moments, and lines within a moment)",
  M2: "every line has hu, pr and en",
  M3: "every parent line has cue, frame, targets and decoy",
  M4: "targets exist in the moment's spots",
  M5: "spots lie within 0..1",
  M6: "every frame named is in moment.frames",
  M7: "scene, build and twist refer to real lines",
  M8: "build asks only parent lines, never repeating a format or line back to back",
  M9: "a cue shares no word with its Hungarian line",
  M10: "a decoy is not one of the line's own words",
  M11: "every accept has the same words as hu",
  M12: "every twist path reaches an end; next points at a real exchange",
  M13: "1,000 seeded runs: no adjacent repeats, every run finishes within 30 questions",
  M14: "public/art and public/audio hold every frame and line, when the folders exist",
  M15: "alt has a non-empty description for every frame",
  M16: "hours are valid [from, to) pairs in 0..24, and every hour of a weekday and of a weekend has a scene",
  M17: "find questions can be answered on their picture, and a right answer moves the story forward",
  M18: "in every picture, the middle of a spot belongs to that spot alone",
  M19: "every scene has an ending, ending ids are unique in it, and each is reachable from exchange 0",
};
const PATH_RULES = {
  P1: "word, word-lesson and phrase ids are unique; every word has hu, pr, en; every lesson word exists; every word is taught in exactly one lesson; a phrase note has 1 to 100 characters",
  P2: "every pic is a real moment, frame and spot, and the spot is visible in that frame",
  P3: "every LEVELS step exists; every sound lesson, word lesson and moment is on the path exactly once; every sound lesson comes before the first word lesson",
  P4: "in path order, every word of a scene's parent lines and of each lesson's phrases was taught in that lesson or earlier",
  P5: "buildWordLesson, 200 seeded runs each way: options are 3 distinct words containing the word, with distinct en and hu; phrase tiles hold every word; every word is asked",
  P6: "every clip exists: public/audio/words/<id>.mp3 for every word and sound word, or public/audio/<folder>/<line>.mp3 where a phrase has clip",
  T1: "nothing cold: every word and pattern was introduced in an earlier step, or is this step's new thing",
  T2: "one new thing: up to 7 words, or one pattern on known words",
  T3: "a new item comes back within 3 steps, within 10, and in 8 steps by the end of the next Stage",
  T4: "those are 3 different sentences and 2 topics at least",
  T5: "no five steps in a row that all bring something new",
  T6: "sentences grow by half a word at most from one Level to the next",
  T7: "a third of what the learner says is answers or statements",
  T8: "every thread is used where it says, in path order, and names its next Stage or is done",
  T9: "every pattern, mix, chat and story question can be answered, and every chat ends",
  T10: "review of 500 known items takes 15 minutes a day at most, and always runs out",
  P7: "sound words: ids unique and clear of WORDS ids and hu; every sound lesson and sound id unique and clear of word lesson ids; every sound has letter, tip, a word that resolves, 2 distinct wrong guides not equal to the real pr; vs has 2 distinct other letters and cutWord works; pair is two different words with different hu",
  P9: "lessons made from drafts match drafts that were reviewed after their last change (scripts/build-lessons.mjs --check)",
  P8: "200 seeded runs of buildSoundLesson, both ways: every step's answer is among its distinct options; every sound gets a read step; non-known runs meet each sound before it is asked",
};
const MOMENT_RUNS = 1000;
const MOMENT_SEED = 20261226;
const MOMENT_MISS_RATES = [0.2, 0.5, 0.8];   // runs cycle through these miss rates

// M12 — walk every choice. A reply with neither end nor next hides itself and the exchange
// repeats. A reply with next jumps to that exchange with a fresh set of replies.
function twistEnds(moment) {
  const ex = moment.twist || [];
  const walk = (i, removed, jumps) => {
    const e = ex[i];
    if (!e) return false;
    const live = e.replies.map((r, k) => k).filter(k => !removed.has(k));
    if (!live.length) return false;
    return live.every(k => {
      const r = e.replies[k];
      if (r.end) return true;
      if (r.next !== undefined) {
        if (jumps.includes(r.next)) return false;           // a loop of next jumps
        return walk(r.next, new Set(), [...jumps, r.next]);
      }
      return walk(i, new Set([...removed, k]), jumps);
    });
  };
  return ex.length ? walk(0, new Set(), [0]) : false;
}

// M19 — the ids of the endings that some sequence of choices from exchange 0 can reach.
// A reply with `end` ends the scene; a reply with `next` moves to that exchange.
function reachableEndIds(moment) {
  const ex = moment.twist || [], ids = new Set(), seen = new Set();
  const visit = i => {
    if (!ex[i] || seen.has(i)) return;
    seen.add(i);
    for (const r of ex[i].replies) {
      if (r.end) ids.add(`${ex[i].says}.${r.line}`);
      else if (r.next !== undefined) visit(r.next);
    }
  };
  visit(0);
  return ids;
}

function simulateMoment(moment) {
  const bad = [];
  withSeededRandom(MOMENT_SEED, () => {
    for (let r = 0; r < MOMENT_RUNS; r++) {
      const missRate = MOMENT_MISS_RATES[r % MOMENT_MISS_RATES.length];
      let queue = buildQueue(moment);
      const asked = [];
      while (queue.length) {
        const q = queue.shift();
        asked.push(q);
        if (asked.length > 30) { bad.push(`run ${r} still has questions after 30`); break; }
        const prev = asked[asked.length - 2];
        if (prev && (prev.type === q.type || prev.line === q.line)) {
          bad.push(`run ${r}: question ${asked.length - 1} and ${asked.length} share ${prev.type === q.type ? "type " + q.type : "line " + q.line}`);
          break;
        }
        if (Math.random() < missRate) queue = requeueMissed(moment, queue, q);
      }
    }
  });
  return bad;
}

function validateMoments(moments) {
  console.log(`\n── moments — ${moments.length} moment(s) ──`);
  const ids = moments.map(m => m.id);
  for (const id of ids.filter((x, i) => ids.indexOf(x) !== i))
    note(`moment ${id}`, "M1", `moment id "${id}" is used more than once`);

  for (const m of moments) {
    const where = `moment ${m.id}`;
    const lineIds = m.lines.map(l => l.id);
    for (const id of lineIds.filter((x, i) => lineIds.indexOf(x) !== i))
      note(where, "M1", `line id "${id}" is used more than once`);

    const frames = new Set(m.frames || []);
    const spots = m.spots || {};
    const lineOf = id => m.lines.find(l => l.id === id);
    const frameRefs = [];   // every frame name used anywhere in the moment

    // M2, M3, M5, M9, M10, M11 — per line, and the spots themselves
    for (const l of m.lines) {
      for (const k of ["hu", "pr", "en"])
        if (typeof l[k] !== "string" || !l[k].trim()) note(where, "M2", `line "${l.id}" has no ${k}`);
      if (l.frame) frameRefs.push(l.frame);
      if (l.who !== "parent") continue;
      for (const k of ["cue", "frame", "decoy"])
        if (typeof l[k] !== "string" || !l[k].trim()) note(where, "M3", `parent line "${l.id}" has no ${k}`);
      if (!Array.isArray(l.targets) || !l.targets.length) note(where, "M3", `parent line "${l.id}" has no targets`);
      for (const t of l.targets || [])
        if (!(t in spots)) note(where, "M4", `line "${l.id}" targets "${t}", which is not in spots`);
      const own = new Set(tokens(l.hu || ""));
      if (l.cue && tokens(l.cue).some(t => own.has(t)))
        note(where, "M9", `cue for "${l.id}" shares a word with "${l.hu}"`);
      if (l.decoy && tokens(l.decoy).some(t => own.has(t)))
        note(where, "M10", `decoy "${l.decoy}" is one of the words of "${l.hu}"`);
      for (const a of l.accept || []) {
        const same = tokens(a).sort().join(" ") === tokens(l.hu).sort().join(" ");
        if (!same) note(where, "M11", `accept "${a}" does not use the same words as "${l.hu}"`);
      }
    }
    for (const [name, s] of Object.entries(spots)) {
      const { x, y, w, h } = s;
      const ok = [x, y, w, h].every(v => typeof v === "number" && v >= 0 && v <= 1) && x + w <= 1 && y + h <= 1;
      if (!ok) note(where, "M5", `spot "${name}" ${JSON.stringify(s)} lies outside 0..1`);
    }

    // M7 — scene, build and twist point at real lines
    for (const id of m.scene || []) if (!lineOf(id)) note(where, "M7", `scene names "${id}", which is not a line`);
    for (const b of m.build || []) {
      if (!lineOf(b.line)) note(where, "M7", `build asks "${b.line}", which is not a line`);
      if (b.frame) frameRefs.push(b.frame);
      if (b.after) frameRefs.push(b.after);
    }
    (m.twist || []).forEach((ex, i) => {
      if (!lineOf(ex.says)) note(where, "M7", `twist ${i} says "${ex.says}", which is not a line`);
      if (ex.frame) frameRefs.push(ex.frame);
      for (const r of ex.replies || []) {
        if (!lineOf(r.line)) note(where, "M7", `twist ${i} replies with "${r.line}", which is not a line`);
        if (r.frame) frameRefs.push(r.frame);
        if (r.next !== undefined && !(m.twist || [])[r.next])
          note(where, "M12", `twist ${i} reply "${r.line}" has next ${r.next}, which is not an exchange`);
      }
    });

    // M8 — build asks only parent lines, and never repeats a format or line back to back
    (m.build || []).forEach((b, i, all) => {
      const l = lineOf(b.line);
      if (l && l.who !== "parent") note(where, "M8", `build item ${i + 1} asks "${b.line}", which is a ${l.who} line`);
      const prev = all[i - 1];
      if (prev && prev.type === b.type) note(where, "M8", `build items ${i} and ${i + 1} both use "${b.type}"`);
      if (prev && prev.line === b.line) note(where, "M8", `build items ${i} and ${i + 1} both ask "${b.line}"`);
    });

    // M6 — every frame named is one of the moment's frames
    for (const f of frameRefs)
      if (!frames.has(f)) note(where, "M6", `frame "${f}" is not in frames [${[...frames].join(", ")}]`);

    // M12 — every twist path reaches an end
    if (!twistEnds(m)) note(where, "M12", "a twist path never reaches an end");

    // M19 — every scene has an ending, ending ids are unique in it, and each is reachable from exchange 0.
    let endIds = null;
    try { endIds = sceneEndings(m).map(e => e.id); }
    catch (err) { note(where, "M19", `endings could not be read: ${err.message}`); }
    if (endIds) {
      if (!endIds.length) note(where, "M19", "scene has no ending");
      for (const id of endIds.filter((x, i) => endIds.indexOf(x) !== i))
        note(where, "M19", `ending id "${id}" is used more than once`);
      const reach = reachableEndIds(m);
      for (const id of endIds) if (!reach.has(id)) note(where, "M19", `ending "${id}" cannot be reached from exchange 0`);
    }

    // M13 — seeded simulation. Only meaningful when the build refers to real lines.
    if ((m.build || []).every(b => lineOf(b.line))) {
      try {
        const bad = simulateMoment(m);
        for (const msg of bad.slice(0, 3)) note(where, "M13", msg);
        if (bad.length > 3) note(where, "M13", `… ${bad.length - 3} more failing runs`);
      } catch (err) {
        note(where, "M13", `simulation threw: ${err.message}`);
      }
    }

    // M14 — pictures and audio, if the folders are there
    const artDir = path.join(ROOT, "public/art", m.art || "");
    if (m.art && fs.existsSync(artDir))
      for (const f of m.frames || [])
        if (!fs.existsSync(path.join(artDir, `${f}.webp`))) note(where, "M14", `missing public/art/${m.art}/${f}.webp`);
    const audioDir = path.join(ROOT, "public/audio", m.audio || "");
    if (m.audio && fs.existsSync(audioDir))
      for (const l of m.lines)
        if (!l.noClip && !fs.existsSync(path.join(audioDir, `${l.id}.mp3`))) note(where, "M14", `missing public/audio/${m.audio}/${l.id}.mp3`);
  }
}

// M17 — a find question can be answered on the picture it is asked on, in the build and when it comes
// back after a miss, and a right answer never moves the story backwards.
for (const m of MOMENTS) {
  const where = `moment ${m.id}`;
  const seen = f => Object.keys(m.spots || {}).filter(k => (m.spots[k].frames || m.frames).includes(f));
  const askable = (l, f) => seen(f).length > 1 && (l.targets || []).some(t => seen(f).includes(t));
  for (const l of (m.lines || []).filter(l => l.who === "parent"))
    if (!m.frames.some(f => askable(l, f))) note(where, "M17", `line "${l.id}" has no picture where it can be tapped`);
  for (const b of m.build || []) {
    const l = m.lines.find(x => x.id === b.line);
    if (l && b.type === "find" && !askable(l, b.frame || l.frame)) note(where, "M17", `find "${b.line}" cannot be answered on "${b.frame || l.frame}"`);
    if (l && b.after && m.frames.indexOf(b.after) <= m.frames.indexOf(b.frame || l.frame)) note(where, "M17", `"${b.line}" goes back from "${b.frame || l.frame}" to "${b.after}"`);
  }
}

// M18 — tapping the middle of a thing never counts as tapping another one.
for (const m of MOMENTS) for (const f of m.frames) {
  const here = Object.entries(m.spots || {}).filter(([, s]) => (s.frames || m.frames).includes(f));
  for (const [a, s] of here) for (const [b, o] of here) {
    const x = s.x + s.w / 2, y = s.y + s.h / 2;
    if (a !== b && x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h) note(`moment ${m.id}`, "M18", `on "${f}" the middle of "${a}" is inside "${b}"`);
  }
}

// M15 — every picture has its own description for screen readers.
// M16 — hours are [from, to) pairs in 0..24 (18:00 to 04:59 is [[18,24],[0,5]]). weekdaysOnly is a
// boolean. Across all scenes, every hour of a weekday and of a weekend must have at least one scene,
// so Home always has something to suggest.
function validateMomentHours(moments) {
  for (const m of moments) {
    const where = `moment ${m.id}`;
    const alt = m.alt || {};
    for (const f of m.frames || []) {
      if (typeof alt[f] !== "string" || !alt[f].trim()) note(where, "M15", `frame "${f}" has no alt text`);
    }
    const hours = m.hours;
    if (!Array.isArray(hours) || !hours.length) { note(where, "M16", "hours is missing or empty"); continue; }
    const covered = new Set();
    for (const pair of hours) {
      const ok = Array.isArray(pair) && pair.length === 2 && pair.every(Number.isInteger) &&
                 pair[0] >= 0 && pair[0] < pair[1] && pair[1] <= 24;
      if (!ok) { note(where, "M16", `hours pair ${JSON.stringify(pair)} is not [from, to) within 0..24`); continue; }
      for (let h = pair[0]; h < pair[1]; h++) {
        if (covered.has(h)) note(where, "M16", `hour ${h} appears in more than one pair`);
        covered.add(h);
      }
    }
    if (m.weekdaysOnly !== undefined && typeof m.weekdaysOnly !== "boolean")
      note(where, "M16", "weekdaysOnly must be true or absent");
  }
  // Coverage: every hour of a weekday and of a weekend has at least one scene.
  for (const weekend of [false, true]) {
    for (let h = 0; h < 24; h++) {
      const fits = moments.filter(m => !(weekend && m.weekdaysOnly) &&
        (m.hours || []).some(([a, b]) => Number.isInteger(a) && Number.isInteger(b) && h >= a && h < b));
      if (!fits.length) note("moment (all scenes)", "M16", `no scene for ${weekend ? "weekend" : "weekday"} hour ${h}`);
    }
  }
}

validateMoments(MOMENTS);
validateMomentHours(MOMENTS);

// ── Path (WORDS, SHAPES, WORD_LESSONS, LEVELS): the words-first track that leads into the scenes ──
const PATH_RUNS = 200;
const PATH_SEED = 20260826;
function validatePath() {
  console.log(`\n── path — ${WORDS.length} word(s), ${WORD_LESSONS.length} word lesson(s), ${LEVELS.length} level(s) ──`);
  const dupes = arr => arr.filter((x, i) => arr.indexOf(x) !== i);
  const wordOf = id => WORDS.find(w => w.id === id);

  // P1 — ids unique, fields present, lesson words exist, each word taught exactly once
  for (const id of dupes(WORDS.map(w => w.id))) note(`word ${id}`, "P1", `word id "${id}" is used more than once`);
  for (const id of dupes(WORD_LESSONS.map(l => l.id))) note(`word lesson ${id}`, "P1", `word lesson id "${id}" is used more than once`);
  for (const id of dupes(WORD_LESSONS.flatMap(l => l.phrases.map(p => p.id)))) note(`phrase ${id}`, "P1", `phrase id "${id}" is used more than once`);
  for (const p of WORD_LESSONS.flatMap(l => l.phrases)) if ("note" in p && (typeof p.note !== "string" || !p.note.trim() || p.note.length > 100))
    note(`phrase ${p.id}`, "P1", "a phrase note must be text of 1 to 100 characters");
  for (const w of WORDS) for (const k of ["hu", "pr", "en"])
    if (typeof w[k] !== "string" || !w[k].trim()) note(`word ${w.id}`, "P1", `word has no ${k}`);
  const taughtIn = new Map();
  for (const l of WORD_LESSONS) for (const id of [...l.words, ...(l.forms || [])]) {
    if (!wordOf(id)) note(`word lesson ${l.id}`, "P1", `lesson word "${id}" is not in WORDS`);
    taughtIn.set(id, (taughtIn.get(id) || 0) + 1);
  }
  for (const l of PATTERNS) for (const id of l.forms) {
    if (!wordOf(id)) note(`pattern ${l.id}`, "P1", `form "${id}" is not in WORDS`);
    taughtIn.set(id, (taughtIn.get(id) || 0) + 1);
  }
  for (const w of WORDS) {
    const n = taughtIn.get(w.id) || 0;
    if (n !== 1) note(`word ${w.id}`, "P1", `word is taught in ${n} lesson(s), needs exactly 1`);
  }

  // P2 — a pic is [moment, frame, spot]; the spot must exist and be visible in that frame, and its close-up must be drawn
  for (const w of WORDS) {
    if (!w.pic) continue;
    if (!fs.existsSync(path.join(ROOT, "public/art/words", `${w.id}.webp`))) note(`word ${w.id}`, "P2", `missing public/art/words/${w.id}.webp; the scene-art draw command with --export writes it`);
    if (w.pic === true) continue;   // drawn alone: src/shared/word-pictures.mjs
    const [mid, frame, spot] = w.pic, where = `word ${w.id}`;
    const m = MOMENTS.find(x => x.id === mid);
    if (!m) { note(where, "P2", `pic names moment "${mid}", which does not exist`); continue; }
    if (!(m.frames || []).includes(frame)) note(where, "P2", `pic names frame "${frame}", not in moment "${mid}"`);
    const s = (m.spots || {})[spot];
    if (!s) note(where, "P2", `pic names spot "${spot}", not in moment "${mid}"`);
    else if (s.frames && !s.frames.includes(frame)) note(where, "P2", `spot "${spot}" is not visible in frame "${frame}"`);
  }

  for (const id of WORD_PICTURES) if (!WORDS.some(w => w.id === id)) note(`word ${id}`, "P2", "src/shared/word-pictures.mjs lists it, but there is no such word");

  // P3 — every LEVELS step exists; every word lesson and moment is on the path exactly once
  const steps = LEVELS.flatMap(l => l.steps.map(s => ({ level: l.id, kind: s[0], id: s[1] })));
  const onPath = {};
  for (const s of steps) {
    const exists = s.kind === "s" ? SOUND_LESSONS.some(l => l.id === s.id)
                 : s.kind === "w" ? WORD_LESSONS.some(l => l.id === s.id)
                 : (({ m: MOMENTS, p: PATTERNS, x: MIXES, c: CHATS, t: STORIES, o: TALKS })[s.kind] || []).some(x => x.id === s.id);
    if (!exists) note(`level ${s.level}`, "P3", `step ["${s.kind}", "${s.id}"] does not exist`);
    const key = `${s.kind}:${s.id}`;
    onPath[key] = (onPath[key] || 0) + 1;
  }
  for (const l of SOUND_LESSONS) {
    const n = onPath[`s:${l.id}`] || 0;
    if (n !== 1) note(`sound lesson ${l.id}`, "P3", `on the path ${n} time(s), needs exactly once`);
  }
  const firstWord = steps.findIndex(s => s.kind === "w");
  steps.forEach((s, i) => {
    if (s.kind === "s" && firstWord >= 0 && i > firstWord)
      note(`sound lesson ${s.id}`, "P3", `comes after the first word lesson (step ${firstWord + 1}); sound lessons come first`);
  });
  for (const l of WORD_LESSONS) {
    const n = onPath[`w:${l.id}`] || 0;
    if (n !== 1) note(`word lesson ${l.id}`, "P3", `on the path ${n} time(s), needs exactly once`);
  }
  for (const m of MOMENTS) {
    const n = onPath[`m:${m.id}`] || 0;
    if (n !== 1) note(`moment ${m.id}`, "P3", `on the path ${n} time(s), needs exactly once`);
  }

  for (const [kind, name, list] of [["p", "pattern", PATTERNS], ["x", "mix", MIXES], ["c", "chat", CHATS], ["t", "story", STORIES], ["o", "your own words", TALKS]]) for (const l of list) {
    const n = onPath[`${kind}:${l.id}`] || 0;
    if (n !== 1) note(`${name} ${l.id}`, "P3", `on the path ${n} time(s), needs exactly once`);
  }
  // wordLessons and moments are each keyed by id alone, so ids must differ across the kinds that share them
  for (const kinds of ["swpxto", "mc"]) for (const id of dupes(steps.filter(s => kinds.includes(s.kind)).map(s => s.id)))
    note(`step ${id}`, "P3", "two steps save their progress under this id");

  // P4 — walking the path in order, every word a scene or lesson uses was taught by then
  const taught = new Set();
  // A known word with an ending counts once its word and the pattern for the ending have been taught.
  const learned = new Set(), patterns = new Set();
  const shaped = t => SHAPES.some(x => x.hu === t && (!x.word || learned.has(x.word)) && (!x.by || patterns.has(x.by)));
  for (const s of steps) {
    if (s.kind === "w") {
      const l = WORD_LESSONS.find(x => x.id === s.id);
      if (!l) continue;
      for (const id of [...l.words, ...(l.forms || [])]) learned.add(id);
      for (const id of [...l.words, ...(l.forms || [])]) { const w = wordOf(id); if (w) plainTokens(w.hu).forEach(t => taught.add(t)); }
      for (const p of l.phrases)
        for (const t of plainTokens(p.hu))
          if (!taught.has(t) && !shaped(t)) note(`word lesson ${l.id}`, "P4", `phrase "${p.hu}" uses "${t}", not taught in this lesson or earlier`);
    } else if (s.kind === "p") {
      patterns.add(s.id); (PATTERNS.find(x => x.id === s.id)?.forms || []).forEach(id => learned.add(id));
      for (const id of PATTERNS.find(x => x.id === s.id)?.forms || []) { const w = wordOf(id); if (w) plainTokens(w.hu).forEach(t => taught.add(t)); }
    } else if (s.kind === "m") {
      const m = MOMENTS.find(x => x.id === s.id);
      if (!m) continue;
      for (const line of sayLines(m))
        for (const t of plainTokens(line.hu))
          if (!taught.has(t)) note(`moment ${m.id}`, "P4", `line "${line.hu}" uses "${t}", not taught in this lesson or earlier`);
    }
  }

  // P5 — the question builder, run with the seeded random, both with and without the meeting steps
  const seenMsg = new Set();
  const once = (where, rule, msg) => { const k = where + rule + msg; if (!seenMsg.has(k)) { seenMsg.add(k); note(where, rule, msg); } };
  withSeededRandom(PATH_SEED, () => {
    for (const l of WORD_LESSONS) for (const known of [false, true]) {
      const where = `word lesson ${l.id}`;
      for (let r = 0; r < PATH_RUNS; r++) {
        let built;
        try { built = buildWordLesson(l, known); }
        catch (err) { once(where, "P5", `buildWordLesson threw (known=${known}): ${err.message}`); break; }
        const asked = new Set();
        for (const s of built) {
          if (s.options) {
            if (!s.options.includes(s.word)) once(where, "P5", `${s.type} of "${s.word}" does not offer it`);
            if (s.options.length !== 3) once(where, "P5", `${s.type} of "${s.word}" has ${s.options.length} options, needs 3`);
            if (new Set(s.options).size !== s.options.length) once(where, "P5", `${s.type} of "${s.word}" repeats an option`);
            const ws = s.options.map(wordOf);
            for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++)
              if (ws[i] && ws[j] && (ws[i].en === ws[j].en || ws[i].hu === ws[j].hu))
                once(where, "P5", `options "${ws[i].id}" and "${ws[j].id}" share an en or hu`);
          }
          if (s.type === "pick") asked.add(s.word);
          if (s.type === "phrase") {
            const p = l.phrases.find(x => x.id === s.phrase);
            if (p) for (const t of plainTokens(p.hu))
              if (!s.tiles.includes(t)) once(where, "P5", `phrase "${p.hu}" tiles lack "${t}"`);
          }
        }
        for (const id of l.words) if (!asked.has(id)) once(where, "P5", `word "${id}" is never asked (known=${known})`);
      }
    }
  });

  // P6 — every clip exists. Phrases with `clip` reuse another folder's line clip.
  const exists = f => fs.existsSync(path.join(ROOT, f));
  const hasWords = exists("public/audio/words");
  if (!hasWords) console.log("  P6: public/audio/words does not exist — skipping word and phrase clip checks.");
  if (hasWords) for (const w of WORDS) {
    const f = `public/audio/${w.audio || "words"}/${w.id}.mp3`;
    if (exists(f) === !!w.noClip) note(`word ${w.id}`, "P6", w.noClip ? `${f} exists but is listed in no-clip.txt` : `missing ${f}`);
  }
  const need = (where, p, folder) => {
    const f = p.clip ? `public/audio/${p.clip[0]}/${p.clip[1]}.mp3` : `public/audio/${folder}/${p.id}.mp3`;
    if (exists(f) === !!p.noClip) note(where, "P6", p.noClip ? `${f} exists but is listed in no-clip.txt` : `missing ${f}`);
  };
  for (const p of SENTENCES) need(`sentence ${p.id}`, p, p.audio);
  for (const x of [...CHATS, ...STORIES, ...TALKS]) for (const l of x.lines) need(`${x.id}.${l.id}`, l, x.audio);
  if (hasWords) for (const w of SOUND_WORDS)
    if (!exists(`public/audio/words/${w.id}.mp3`)) note(`sound word ${w.id}`, "P6", `missing public/audio/words/${w.id}.mp3`);
  for (const l of WORD_LESSONS) for (const p of l.phrases) {
    if (p.clip) {
      const f = `public/audio/${p.clip[0]}/${p.clip[1]}.mp3`;
      if (!exists(f)) note(`phrase ${p.id}`, "P6", `missing ${f}`);
    } else if (!p.audio && hasWords && !exists(`public/audio/words/${p.id}.mp3`)) {
      note(`phrase ${p.id}`, "P6", `missing public/audio/words/${p.id}.mp3`);
    }
  }
}
validatePath();

// ── Stages (from Stage 2): the rules that keep the course gradual. docs/specs/path-to-b2.md, section 5 ──
const STAGE_RUNS = 200;
const REVIEW_MINUTES = 15, SECONDS_PER_ITEM = 15;
function validateStages() {
  const steps = STAGES.flatMap((st, si) => st.levels.flatMap((l, li) => l.steps.map(([kind, id]) => ({ stage: si + 1, level: l.id, li, kind, id }))));
  const from = steps.findIndex(s => s.stage > 1);
  console.log(`\n── stages — ${STAGES.length} stage(s), ${steps.length} step(s), ${SENTENCES.length} sentence(s), ${THREADS.length} thread(s) ──`);
  if (from < 0) return;
  const listOf = { s: SOUND_LESSONS, w: WORD_LESSONS, m: MOMENTS, p: PATTERNS, x: MIXES, c: CHATS, t: STORIES, o: TALKS };
  const wordOf = id => WORDS.find(w => w.id === id), sentence = id => SENTENCES.find(x => x.id === id);
  const uniq = list => [...new Map(list.map(p => [p.hu, p])).values()];
  const wordCount = p => plainTokens(p.hu).length, mean = a => a.reduce((x, y) => x + y, 0) / a.length;

  for (const p of SENTENCES) {
    for (const k of ["hu", "pr", "en"]) if (!p[k]?.trim()) note(`sentence ${p.id}`, "T1", `no ${k}`);
    if (!["tell", "ask", "say"].includes(p.act)) note(`sentence ${p.id}`, "T7", `act must be tell, ask or say, got ${JSON.stringify(p.act)}`);
    const own = plainTokens(p.hu).sort().join(" ");
    for (const a of p.accept || []) if (a.split(" ").sort().join(" ") !== own) note(`sentence ${p.id}`, "T1", `accept "${a}" does not use the same words as "${p.hu}"`);
  }
  for (const f of ["id", "hu"]) SENTENCES.map(x => x[f]).filter((x, i, a) => a.indexOf(x) !== i).forEach(x => note(`sentence ${x}`, "T1", `${f} is used more than once`));

  // What each step holds: `said` by the learner, `heard` only, and the new `words` or `pattern` it brings.
  for (const s of steps) {
    const x = s.item = listOf[s.kind].find(i => i.id === s.id);
    s.where = `step ${s.id}`; s.said = []; s.heard = []; s.words = []; s.pattern = null;
    if (!x) continue;                                                  // P3 reports it
    if (s.kind === "w") { s.words = [...x.words, ...(x.forms || [])]; s.said = x.phrases; }
    if (s.kind === "m") { s.said = sayLines(x); s.heard = x.lines.filter(l => l.who === "child"); }
    if (s.kind === "p") { s.words = x.forms; s.pattern = x; s.said = uniq([...x.meet, ...x.make, ...(x.hear || []), ...x.gaps.map(g => sentence(g[0]))].filter(Boolean)); }
    if (s.kind === "x") s.said = x.use;
    if (s.kind === "c") { s.said = uniq(x.turns.flatMap(t => t.replies.map(r => sentence(r.s))).filter(Boolean)); s.heard = x.lines; }
    if (s.kind === "t" || s.kind === "o") s.heard = x.lines;
    for (const p of s.said) if (p.missing) note(s.where, "T1", `sentence "${p.id}" does not exist`);
    s.said = s.said.filter(p => !p.missing);
    s.topic = x.topic || (s.kind === "m" ? s.id : "things");
  }

  // T1, T2 — in path order, every word and pattern was met before, or is this step's one new thing
  const known = new Set(), met = new Set();
  steps.forEach((s, i) => {
    const learn = () => s.words.map(wordOf).filter(Boolean).forEach(w => known.add(w.id));
    if (i < from) { learn(); return; }
    const base = s.words.filter(id => !wordOf(id)?.form).length;
    if (base > 7) note(s.where, "T2", `${base} new words, 7 at most`);
    if (s.pattern) {
      const fresh = s.words.map(wordOf).filter(w => w && !w.form);
      // A pattern works on known words, and may bring up to three small words of its own (majd; is), as the course map allows.
      if (fresh.length > 3) note(s.where, "T2", `a pattern also brings ${fresh.map(w => w.hu).join(", ")}, 3 small words at most`);
      for (const w of s.words.map(wordOf)) if (w?.form && !known.has(w.form)) note(s.where, "T2", `"${w.hu}" is a form of "${w.form}", which has not been taught`);
      met.add(s.pattern.id);
    }
    learn();
    for (const p of [...s.said, ...s.heard]) {
      const covered = new Set(wordSpots(p).filter(x => (!x.id || known.has(x.id)) && (!x.by || met.has(x.by))).flatMap(x => x.at));
      plainTokens(p.hu).forEach((t, k) => { if (!covered.has(k)) note(s.where, "T1", `"${p.hu}" uses "${t}", which has not been introduced`); });
      for (const pt of PATTERNS) if (!met.has(pt.id) && pt.find?.test(p.hu)) note(s.where, "T1", `"${p.hu}" uses the pattern "${pt.id}", which has not been introduced`);
    }
  });
  for (const p of SENTENCES.filter(x => x.review)) {
    const covered = new Set(wordSpots(p).flatMap(x => x.at));
    if (plainTokens(p.hu).some((_, k) => !covered.has(k))) note(`sentence ${p.id}`, "T1", `"${p.hu}" has a word no step teaches, so it could never be used`);
  }

  // T3, T4 — a new item comes back soon, again within ten steps, and often. Each part is checked once the path is long enough.
  // "By the end of the next Stage" can only be judged when every Level the map plans for that Stage is built.
  const map = readMap(), built = new Set(LEVELS.map(l => l.id)), whole = n => map.filter(l => l.stage === n).every(l => built.has(l.id));
  // The last Stage has no next one: its words must be back by its own end, all but those of its last four Levels, which Practice carries on.
  const finalStage = map.at(-1).stage, late = new Set(map.filter(l => l.stage === finalStage).slice(-4).map(l => l.id));
  const lastOfNextStage = s => { const n = Math.min(s.stage + 1, finalStage); return whole(n) && !late.has(s.level) ? steps.reduce((k, x, i) => x.stage === n ? i : k, -1) : -1; };
  let waiting = 0;
  const counts = [];
  steps.forEach((s, i) => {
    if (i < from) return;
    // Items: each new word, counted in any of its forms, and each new ending, counted on any word.
    const items = s.words.filter(id => !wordOf(id)?.form).map(id => ({ name: `"${wordOf(id)?.hu}"`, in: p => wordsIn(p).includes(id) }));
    if (s.pattern) {
      // `small`: the pattern is about a small word (már, kell), which is counted as a word.
      const own = new Set(s.pattern.small ? [] : s.words.filter(id => wordOf(id)?.form));
      if (own.size || SHAPES.some(x => x.by === s.id)) items.push({ name: `the ending of "${s.id}"`, in: p => wordSpots(p).some(x => x.by === s.id || own.has(x.id)) });
    }
    for (const item of items) {
      const uses = steps.flatMap((x, k) => k > i ? [...x.said, ...x.heard].filter(item.in).map(p => ({ k, hu: p.hu, topic: x.topic })) : []);
      const left = steps.length - 1 - i, name = item.name;
      if (process.env.TRIAL_COUNTS) counts.push([s.id, name, [...new Set(uses.map(u => steps[u.k].id))]]);
      if (left >= 3 && !uses.some(u => u.k <= i + 3)) note(s.where, "T3", `${name} does not come back within 3 steps`);
      if (left >= 10 && !uses.some(u => u.k > i + 3 && u.k <= i + 10)) note(s.where, "T3", `${name} does not come back again within 10 steps`);
      const end = lastOfNextStage(s);
      if (end < 0) { waiting++; continue; }
      const within = uses.filter(u => u.k <= end);
      if (new Set(within.map(u => u.k)).size < 8) note(s.where, "T3", `${name} is in ${new Set(within.map(u => u.k)).size} later step(s) by the end of the next Stage, needs 8`);
      if (new Set(within.map(u => u.hu)).size < 3 || new Set(within.map(u => u.topic)).size < 2) note(s.where, "T4", `${name} needs 3 different sentences and 2 topics`);
    }
  });
  if (process.env.TRIAL_COUNTS) fs.writeFileSync(process.env.TRIAL_COUNTS, JSON.stringify(counts));
  if (waiting) console.log(`  T3/T4: ${waiting} item(s) have their "8 steps, 3 sentences, 2 topics" checked once the next Stage is complete.`);

  // T5 — room to breathe: no five steps in a row that all bring something new
  for (let i = from; i + 5 <= steps.length; i++)
    if (steps.slice(i, i + 5).every(s => s.words.length || s.pattern)) note(steps[i].where, "T5", "this step and the four after it all bring something new");

  // T6 — sentences grow by half a word at most from one Level to the next
  const levels = STAGES.flatMap((st, si) => st.levels.map(l => ({ stage: si + 1, id: l.id, said: uniq(steps.filter(s => s.level === l.id).flatMap(s => s.said)) }))).filter(l => l.said.length);
  for (const s of steps) for (const p of s.said) if (wordCount(p) > figures(s.stage).line) note(s.where, "T6", `"${p.hu}" is ${wordCount(p)} words to build, ${figures(s.stage).line} at most in Stage ${s.stage}`);
  levels.forEach((l, i) => {
    l.mean = mean(l.said.map(wordCount));
    if (i && l.stage > 1 && l.mean - levels[i - 1].mean > 0.5) note(`level ${l.id}`, "T6", `sentences average ${l.mean.toFixed(1)} words, up from ${levels[i - 1].mean.toFixed(1)}`);
    // T7 — at least a third of what the learner says is an answer or a statement
    if (l.stage > 1) {
      const share = l.said.filter(p => p.act === "say").length / l.said.length;
      if (share < 1 / 3) note(`level ${l.id}`, "T7", `${Math.round(share * 100)}% of what the learner says is an answer or statement, needs a third`);
      console.log(`  level ${l.id}: ${l.said.length} sentences, ${l.mean.toFixed(1)} words on average, ${Math.round(share * 100)}% answers or statements`);
    }
  });

  // T8 — every thread's steps exist, are in path order and really use it; and it goes on or is finished
  for (const t of THREADS) {
    let last = -1;
    for (const [kind, id] of t.at) {
      const k = steps.findIndex(s => s.kind === kind && s.id === id), s = steps[k];
      if (!s) { note(`thread ${t.id}`, "T8", `step ["${kind}", "${id}"] is not on the path`); continue; }
      if (k <= last) note(`thread ${t.id}`, "T8", `step "${id}" is out of path order`);
      last = k;
      if (![...s.said, ...s.heard, ...s.words.map(wordOf).filter(Boolean)].some(p => t.find.test(p.hu))) note(`thread ${t.id}`, "T8", `step "${id}" never uses it`);
    }
    if (!t.done && !(t.next?.stage && t.next.hu)) note(`thread ${t.id}`, "T8", "names no next Stage and is not marked done");
  }

  // T9 — the builders, run many times: every question can be answered, and no sentence is asked twice in a row
  const seen = new Set(), once = (where, msg) => { if (!seen.has(where + msg)) { seen.add(where + msg); note(where, "T9", msg); } };
  const tilesOK = (where, p, tiles) => {
    const left = [...tiles];
    for (const t of plainTokens(p.hu)) { const i = left.indexOf(t); if (i < 0) once(where, `tiles for "${p.hu}" lack "${t}"`); else left.splice(i, 1); }
  };
  withSeededRandom(PATH_SEED, () => {
    for (const [build, list] of [[buildPattern, PATTERNS], [buildMix, MIXES]]) for (const x of list) {
      for (const [id, word, wrong] of x.gaps) {
        const p = sentence(id);
        if (!p) { once(x.id, `gap names sentence "${id}", which does not exist`); continue; }
        if (p.hu.split(word).length !== 2) once(x.id, `gap "${word}" must be in "${p.hu}" exactly once`);
        for (const w of wrong) if (saysIt(p, plainTokens(p.hu.replace(word, w)))) once(x.id, `wrong choice "${w}" is right in "${p.hu}"`);
      }
      for (let r = 0; r < STAGE_RUNS; r++) {
        const q = build(x);
        q.forEach((s, i) => {
          if (!s.s) return;
          const p = sentence(s.s);
          if (i && q[i - 1].s === s.s && s.type !== "meet" && q[i - 1].type !== "meet") once(x.id, `"${p.hu}" is asked twice in a row`);
          if (s.type === "hear" && (!s.options.includes(p.en) || new Set(s.options).size !== 3)) once(x.id, `hear options for "${p.hu}" are not 3 different ones with the answer`);
          if (s.type === "make") tilesOK(x.id, p, s.tiles);
          if ((s.type === "inside" || s.type === "ending") && (!s.options.includes(s.answer) || new Set(s.options).size !== 3)) once(x.id, `"${s.type}" options for "${s.shape}" are not 3 different ones with the answer`);
          if (s.type === "ending" && !(s.cut > 0 && s.cut < s.shape.length)) once(x.id, `no ending found in "${s.shape}"`);
        });
      }
    }
    for (const c of CHATS) {
      const reach = new Set([0]), ends = new Set();
      c.turns.forEach((t, i) => {
        if (!c.lines.some(l => l.id === t.says)) once(c.id, `turn ${i} says "${t.says}", which is not a line`);
        for (const r of t.replies) {
          const p = sentence(r.s);
          if (!p) { once(c.id, `reply "${r.s}" does not exist`); continue; }
          if (r.end) ends.add(i);
          else if (!(r.next > i && r.next < c.turns.length)) once(c.id, `reply "${r.s}" in turn ${i} must end or go to a later turn`);
          else if (reach.has(i)) reach.add(r.next);
          for (let k = 0; k < 20; k++) tilesOK(c.id, p, replyTiles(c, r.s));
        }
        for (const f of [t.frame, ...t.replies.map(r => r.frame)]) if (!PICTURES[c.picture]?.frames.includes(f)) once(c.id, `frame "${f}" is not in picture "${c.picture}"`);
      });
      c.turns.forEach((_, i) => { if (!reach.has(i)) once(c.id, `turn ${i} can never be reached`); });
      if (![...ends].some(i => reach.has(i))) once(c.id, "never ends");
      for (const id of c.tonight) if (!sentence(id)) once(c.id, `tonight names "${id}", which does not exist`);
    }
    for (const x of [...PATTERNS, ...MIXES, ...WORD_LESSONS]) if (x.picture && !(PICTURES[x.picture] && (!x.frame || PICTURES[x.picture].frames.includes(x.frame)))) once(x.id, `opens on "${x.picture} @${x.frame || ""}", which is not a picture`);
    for (const t of TALKS) {
      if (!t.prompt || !PICTURES[t.picture]?.frames.includes(t.lines[0]?.frame)) once(t.id, "needs a prompt and a picture");
      if (!t.lines.some(l => l.part === "short") || !t.lines.some(l => l.part === "full")) once(t.id, "needs a short and a fuller model answer");
      for (const w of t.lean || []) if (!wordOf(w)) once(t.id, `leans on "${w}", which does not exist`);
    }
    for (const t of STORIES) {
      for (const w of t.keys || []) if (!wordOf(w)) once(t.id, `key word "${w}" does not exist`);
      for (const l of t.lines) if (!PICTURES[t.picture]?.frames.includes(l.frame)) once(t.id, `frame "${l.frame}" is not in picture "${t.picture}"`);
      for (const a of t.ask) if (new Set([a.right, ...a.wrong]).size !== a.wrong.length + 1) once(t.id, `"${a.q}" repeats an answer`);
    }
  });

  // T10 — review stays small. A learner with 500 items at the top box, due evenly, does every round for two weeks.
  // Real words are used for the sentences; the load itself only depends on the longest gap.
  const top = (() => { let rec, day = "2027-01-01", gap = 0; for (let i = 0; i < 12; i++) { rec = scheduleLine(rec, true, day); gap = (Date.parse(rec.due) - Date.parse(day)) / 864e5; day = rec.due; } return gap; })();
  const minutes = 500 / top * SECONDS_PER_ITEM / 60;
  if (minutes > REVIEW_MINUTES) note("review", "T10", `500 known items need ${minutes.toFixed(0)} minutes a day, ${REVIEW_MINUTES} at most`);
  // Every word is tested, 500 at a time (Tom, 31 December 2026). The words taught before a group are known but not due, so its sentences can be used.
  const GROUP = 500, wordLessons = Object.fromEntries(PATTERNS.map(x => [x.id, { runs: 1 }]));
  let rounds = 0, asked = 0, alone = 0, most = 0;
  for (let from = 0; from < WORDS.length; from += GROUP) {
    const start = Math.max(0, Math.min(from, WORDS.length - GROUP));   // the last group is a full one too
    let words = Object.fromEntries(WORDS.slice(0, start + GROUP).map((w, i) => [w.id, { box: 1, due: i < start ? "2028-01-01" : addDays("2027-01-01", i % 3) }])), sentences = {};
    for (let d = 0; d < 14; d++) for (let day = addDays("2027-01-01", d), r = 0; ; r++) {
      const due = getDuePractice({ lines: {}, words, sentences, wordLessons }, day);
      if (!due.length) break;
      if (r > 40) { note("review", "T10", "practice never runs out of items on one day"); break; }
      rounds++; most = Math.max(most, r + 1);
      for (const x of due) {
        asked++;
        if (x.kind === "word") { alone++; words = { ...words, [x.word.id]: scheduleLine(words[x.word.id], true, day) }; continue; }
        const before = words;
        words = creditWords(words, wordsIn(x.sentence), [], day);
        sentences[x.sentence.id] = day;
        if (x.words.some(id => words[id].due <= day)) note(`sentence ${x.sentence.id}`, "T10", "a due word it credits is still due");
        if (Object.keys(before).length !== Object.keys(words).length) note(`sentence ${x.sentence.id}`, "T10", "review started a word that was never taught");
      }
    }
  }
  console.log(`  review: longest gap ${top} days, ${minutes.toFixed(1)} minutes a day for 500 known items. All ${WORDS.length} words in groups of ${GROUP}, two weeks each: ${asked} questions in ${rounds} rounds (${most} on the busiest day), ${asked - alone} of them sentences.`);
}
validateStages();

// Lessons made from drafts: every Level is reviewed, and the app holds exactly what was reviewed.
if (!design) {
  const run = spawnSync(process.execPath, [path.join(ROOT, "scripts/build-lessons.mjs"), "--check"], { encoding: "utf8" });
  if (run.status) run.stderr.trim().split("\n").forEach(line => note("built lessons", "P9", line));
}

// ── Sounds (SOUND_WORDS, SOUND_LESSONS in App.jsx): the first level, before any word lesson ──
const SOUND_RUNS = 200;
const SOUND_SEED = 20260827;
function validateSounds() {
  console.log(`\n── sounds — ${SOUND_LESSONS.length} sound lesson(s), ${SOUND_WORDS.length} sound word(s) ──`);
  const dupes = arr => arr.filter((x, i) => arr.indexOf(x) !== i);
  const sounds = SOUND_LESSONS.flatMap(l => l.sounds);
  const soundOf = id => sounds.find(x => x.id === id);

  // P7 — ids, fields, and the data each sound and pair needs to be asked properly
  for (const id of dupes(SOUND_WORDS.map(w => w.id))) note(`sound word ${id}`, "P7", `sound word id "${id}" is used more than once`);
  for (const w of SOUND_WORDS) {
    const where = `sound word ${w.id}`;
    if (WORDS.some(x => x.id === w.id)) note(where, "P7", `id "${w.id}" clashes with a WORDS id`);
    // A Stage 1 word is met right after the sounds, so it can't be a sound word too. Later Stages may teach one properly.
    if (WORDS.some(x => x.hu === w.hu && !x.audio)) note(where, "P7", `hu "${w.hu}" clashes with a WORDS hu`);
    for (const k of ["hu", "pr", "en"])
      if (typeof w[k] !== "string" || !w[k].trim()) note(where, "P7", `sound word has no ${k}`);
  }
  for (const id of dupes(SOUND_LESSONS.map(l => l.id))) note(`sound lesson ${id}`, "P7", `sound lesson id "${id}" is used more than once`);
  for (const l of SOUND_LESSONS)
    if (WORD_LESSONS.some(w => w.id === l.id)) note(`sound lesson ${l.id}`, "P7", `sound lesson id clashes with a word lesson id`);
  for (const id of dupes(sounds.map(x => x.id))) note(`sound ${id}`, "P7", `sound id "${id}" is used more than once`);
  for (const x of sounds) {
    const where = `sound ${x.id}`;
    if (typeof x.letter !== "string" || !x.letter.trim()) note(where, "P7", "has no letter");
    if (typeof x.tip !== "string" || !x.tip.trim()) note(where, "P7", "has no tip");
    const w = getSoundWord(x.word);
    if (!w) note(where, "P7", `word "${x.word}" does not resolve`);
    const wrong = x.wrong || [];
    if (wrong.length !== 2 || new Set(wrong).size !== 2)
      note(where, "P7", `needs exactly 2 distinct wrong guides, has ${JSON.stringify(wrong)}`);
    if (w && wrong.includes(w.pr)) note(where, "P7", `a wrong guide is the real pronunciation "${w.pr}"`);
    if (x.vs !== undefined) {
      const vs = x.vs;
      if (!Array.isArray(vs) || vs.length !== 2 || new Set(vs).size !== 2 || vs.includes(x.letter))
        note(where, "P7", `vs needs 2 distinct letters other than "${x.letter}", has ${JSON.stringify(vs)}`);
      if (w && cutWord(x) === null) note(where, "P7", `cutWord finds no "${x.letter}" in "${w.hu}"`);
    }
  }
  for (const l of SOUND_LESSONS) if (l.pair !== undefined) {
    const where = `sound lesson ${l.id}`;
    if (!Array.isArray(l.pair) || l.pair.length !== 2 || l.pair[0] === l.pair[1]) {
      note(where, "P7", `pair needs two different words, has ${JSON.stringify(l.pair)}`);
      continue;
    }
    const ws = l.pair.map(getSoundWord);
    if (ws.some(w => !w)) note(where, "P7", `pair ${JSON.stringify(l.pair)} does not resolve`);
    else if (ws[0].hu === ws[1].hu) note(where, "P7", `pair words both say "${ws[0].hu}"`);
  }

  // P8 — the step builder, 200 seeded runs each way: answers, read coverage, and meet-before-ask
  const seenMsg = new Set();
  const once = (where, msg) => { const k = where + msg; if (!seenMsg.has(k)) { seenMsg.add(k); note(where, "P8", msg); } };
  withSeededRandom(SOUND_SEED, () => {
    for (const l of SOUND_LESSONS) for (const known of [false, true]) {
      const where = `sound lesson ${l.id}`;
      for (let r = 0; r < SOUND_RUNS; r++) {
        let built;
        try { built = buildSoundLesson(l, known); }
        catch (err) { once(where, `buildSoundLesson threw (known=${known}): ${err.message}`); break; }
        const met = new Set(), read = new Set();
        for (const s of built) {
          if (s.type === "meet") { met.add(s.sound); continue; }
          const name = s.sound ?? s.word;
          let answer;
          if (s.type === "read") {
            const x = soundOf(s.sound), w = x && getSoundWord(x.word);
            answer = w && w.pr;
            read.add(s.sound);
          } else if (s.type === "spell") {
            answer = soundOf(s.sound)?.letter;
          } else if (s.type === "pair") {
            answer = s.word;
          }
          if (!s.options || !s.options.includes(answer))
            once(where, `${s.type} of "${name}" does not offer its answer ${JSON.stringify(answer)} (known=${known})`);
          else if (new Set(s.options).size !== s.options.length)
            once(where, `${s.type} of "${name}" repeats an option (known=${known})`);
          if (!known && s.sound !== undefined && !met.has(s.sound))
            once(where, `"${s.sound}" is asked (${s.type}) before it is met`);
        }
        for (const x of l.sounds) if (!read.has(x.id)) once(where, `sound "${x.id}" never gets a read step (known=${known})`);
      }
    }
  });
}
validateSounds();

if (design) { console.log("@@" + JSON.stringify(problems.filter(p => p.rule !== "P6"))); process.exit(0); }
const byRule = problems.reduce((a, p) => ((a[p.rule] = (a[p.rule] || 0) + 1), a), {});
const RULES = {
  R1: "lesson has a valid `rung`",
  R2: "rung climbs by at most 1, never falls back",
  R3: "phrase length matches its rung",
  R4: "carry-over clears the rung floor (backstop; R5 is the real guarantee)",
  R5: "new lexemes within budget — the foundation guarantee",
  R6: "every spine lexeme recurs across lessons",
  R7: "every spine lexeme reaches a sentence",
  R8: "rung sits inside its band's range",
  R9: "question types are buildable at the rung",
  R10: "every declared type survives real question generation",
  ...MOMENT_RULES,
  ...PATH_RULES,
};

console.log("\n" + "─".repeat(60));
if (!problems.length) {
  console.log("Curriculum shape OK — all rules pass.");
  process.exit(0);
}
for (const [rule, msgText] of Object.entries(RULES)) {
  const hits = problems.filter(p => p.rule === rule);
  if (!hits.length) continue;
  console.log(`\n${rule} — ${msgText} (${hits.length} failure${hits.length === 1 ? "" : "s"})`);
  const label = h => (String(h.lessonId).includes(" ") ? h.lessonId : `lesson ${h.lessonId}`);
  for (const h of hits.slice(0, 12)) console.log(`   ${label(h)}: ${h.msg}`);
  if (hits.length > 12) console.log(`   … and ${hits.length - 12} more`);
}
console.log("\n" + "─".repeat(60));
console.log(`${problems.length} failures across ${Object.keys(byRule).length} rules.`);
process.exit(1);
