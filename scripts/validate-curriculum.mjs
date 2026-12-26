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
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/curriculum.config.json"), "utf8"));
const args = process.argv.slice(2);
const only = args.includes("--track") ? args[args.indexOf("--track") + 1] : null;
const verbose = args.includes("--verbose");

// LESSONS and the question engine both live in App.jsx above the STYLES banner,
// which is JSX-free. We import the real generateQuestions rather than modelling what
// it does — R10 below depends on exercising the actual code path.
async function loadApp() {
  const src = fs.readFileSync(path.join(ROOT, "src/App.jsx"), "utf8");
  const logic = src.split("// ─── STYLES")[0].replace(/^import .*$/m, "");
  const stub = "const useState=()=>[],useEffect=()=>{},useCallback=f=>f,useMemo=f=>f,useRef=()=>({});" +
               "const localStorage={getItem:()=>null,setItem:()=>{}};";
  return import("data:text/javascript;base64," +
    Buffer.from(stub + logic + "\nexport {LESSONS, generateQuestions, MOMENTS, QUESTION_TYPES, getLine, sayLines, buildQueue, requeueMissed, suggestMoment, WORDS, WORD_LESSONS, LEVELS, buildWordLesson, plainTokens, sceneEndings, SOUND_WORDS, SOUND_LESSONS, getSoundWord, buildSoundLesson, cutWord};").toString("base64"));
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

const { LESSONS, generateQuestions, MOMENTS, QUESTION_TYPES, getLine, sayLines, buildQueue, requeueMissed, suggestMoment, WORDS, WORD_LESSONS, LEVELS, buildWordLesson, plainTokens, sceneEndings, SOUND_WORDS, SOUND_LESSONS, getSoundWord, buildSoundLesson, cutWord } = await loadApp();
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
  P1: "word, word-lesson and phrase ids are unique; every word has hu, pr, en; every lesson word exists; every word is taught in exactly one lesson",
  P2: "every pic is a real moment, frame and spot, and the spot is visible in that frame",
  P3: "every LEVELS step exists; every sound lesson, word lesson and moment is on the path exactly once; every sound lesson comes before the first word lesson",
  P4: "in path order, every word of a scene's parent lines and of each lesson's phrases was taught in that lesson or earlier",
  P5: "buildWordLesson, 200 seeded runs each way: options are 3 distinct words containing the word, with distinct en and hu; phrase tiles hold every word; every word is asked",
  P6: "every clip exists: public/audio/words/<id>.mp3 for every word and sound word, or public/audio/<folder>/<line>.mp3 where a phrase has clip",
  P7: "sound words: ids unique and clear of WORDS ids and hu; every sound lesson and sound id unique and clear of word lesson ids; every sound has letter, tip, a word that resolves, 2 distinct wrong guides not equal to the real pr; vs has 2 distinct other letters and cutWord works; pair is two different words with different hu",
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

// ── Path (WORDS, WORD_LESSONS, LEVELS): the words-first track that leads into the scenes ──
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
  for (const w of WORDS) for (const k of ["hu", "pr", "en"])
    if (typeof w[k] !== "string" || !w[k].trim()) note(`word ${w.id}`, "P1", `word has no ${k}`);
  const taughtIn = new Map();
  for (const l of WORD_LESSONS) for (const id of l.words) {
    if (!wordOf(id)) note(`word lesson ${l.id}`, "P1", `lesson word "${id}" is not in WORDS`);
    taughtIn.set(id, (taughtIn.get(id) || 0) + 1);
  }
  for (const w of WORDS) {
    const n = taughtIn.get(w.id) || 0;
    if (n !== 1) note(`word ${w.id}`, "P1", `word is taught in ${n} lesson(s), needs exactly 1`);
  }

  // P2 — a pic is [moment, frame, spot]; the spot must exist and be visible in that frame
  for (const w of WORDS) {
    if (!w.pic) continue;
    const [mid, frame, spot] = w.pic, where = `word ${w.id}`;
    const m = MOMENTS.find(x => x.id === mid);
    if (!m) { note(where, "P2", `pic names moment "${mid}", which does not exist`); continue; }
    if (!(m.frames || []).includes(frame)) note(where, "P2", `pic names frame "${frame}", not in moment "${mid}"`);
    const s = (m.spots || {})[spot];
    if (!s) note(where, "P2", `pic names spot "${spot}", not in moment "${mid}"`);
    else if (s.frames && !s.frames.includes(frame)) note(where, "P2", `spot "${spot}" is not visible in frame "${frame}"`);
  }

  // P3 — every LEVELS step exists; every word lesson and moment is on the path exactly once
  const steps = LEVELS.flatMap(l => l.steps.map(s => ({ level: l.id, kind: s[0], id: s[1] })));
  const onPath = {};
  for (const s of steps) {
    const exists = s.kind === "s" ? SOUND_LESSONS.some(l => l.id === s.id)
                 : s.kind === "w" ? WORD_LESSONS.some(l => l.id === s.id)
                 : s.kind === "m" ? MOMENTS.some(m => m.id === s.id) : false;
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

  // P4 — walking the path in order, every word a scene or lesson uses was taught by then
  const taught = new Set();
  for (const s of steps) {
    if (s.kind === "w") {
      const l = WORD_LESSONS.find(x => x.id === s.id);
      if (!l) continue;
      for (const id of l.words) { const w = wordOf(id); if (w) plainTokens(w.hu).forEach(t => taught.add(t)); }
      for (const p of l.phrases)
        for (const t of plainTokens(p.hu))
          if (!taught.has(t)) note(`word lesson ${l.id}`, "P4", `phrase "${p.hu}" uses "${t}", not taught in this lesson or earlier`);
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
  if (hasWords) for (const w of WORDS)
    if (!exists(`public/audio/words/${w.id}.mp3`)) note(`word ${w.id}`, "P6", `missing public/audio/words/${w.id}.mp3`);
  if (hasWords) for (const w of SOUND_WORDS)
    if (!exists(`public/audio/words/${w.id}.mp3`)) note(`sound word ${w.id}`, "P6", `missing public/audio/words/${w.id}.mp3`);
  for (const l of WORD_LESSONS) for (const p of l.phrases) {
    if (p.clip) {
      const f = `public/audio/${p.clip[0]}/${p.clip[1]}.mp3`;
      if (!exists(f)) note(`phrase ${p.id}`, "P6", `missing ${f}`);
    } else if (hasWords && !exists(`public/audio/words/${p.id}.mp3`)) {
      note(`phrase ${p.id}`, "P6", `missing public/audio/words/${p.id}.mp3`);
    }
  }
}
validatePath();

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
    if (WORDS.some(x => x.id === w.id || x.hu === w.id)) note(where, "P7", `id "${w.id}" clashes with a WORDS id or hu`);
    if (WORDS.some(x => x.hu === w.hu)) note(where, "P7", `hu "${w.hu}" clashes with a WORDS hu`);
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
