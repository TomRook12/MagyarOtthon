// Turns reviewed lesson drafts (docs/curriculum/lessons/N.N.md) into the app's data (src/content/built/stage-N.mjs).
//   node scripts/build-lessons.mjs          write the files
//   node scripts/build-lessons.mjs --check  fail if a file no longer matches its drafts, or a draft is unreviewed
//   node scripts/build-lessons.mjs --draft  write every drafted Level, reviewed and approved or not, to try it out; the validator still fails
//   node scripts/build-lessons.mjs --gaps   print every missing-word question, to read through
// Ids come from the Hungarian itself, so a line keeps its id, its progress and its clip until its words change.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readMap, wordsOf } from "./course-map.mjs";
import { drafted, isApproved, isReviewed, readLesson, tok, tonightOf, turnsOf } from "./lesson-format.mjs";
import { pronounce } from "./pronounce.mjs";
import { PICTURES } from "../src/shared/pictures.mjs";
import { SPEAKERS } from "../src/shared/people.mjs";
import * as s1 from "../src/content/stage-1.mjs";
import * as s2 from "../src/content/stage-2.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = process.env.BUILT_DIR || path.join(ROOT, "src/content/built");
const FIRST = { 2: "2.2" };                              // Level 2.1 is written by hand in stage-2.mjs
const PLAIN = { á: "a", é: "e", í: "i", ó: "o", ö: "o", ő: "o", ú: "u", ü: "u", ű: "u" };
const slug = t => t.toLowerCase().replace(/[áéíóöőúüű]/g, c => PLAIN[c]).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fail = text => { throw new Error(text); };
const cap = t => t[0].toUpperCase() + t.slice(1);

const map = readMap(), planned = map.flatMap(wordsOf);
const words = [...s1.WORDS, ...s2.WORDS].map(w => ({ ...w })), wordIds = new Set([...words, ...s1.SOUND_WORDS].map(w => w.id));
const sentences = new Map(s2.SENTENCES.map(p => [p.hu, p])), sentenceIds = new Map(s2.SENTENCES.map(p => [p.id, p.hu]));
const recorded = new Map(s1.MOMENTS.flatMap(m => m.lines.filter(l => l.who === "parent").map(l => [l.hu, [m.audio || m.id, l.id]])));   // clips to use again
const root = w => w.form ? root(words.find(x => x.id === w.form)) : w;

// A map word -> its entry in WORDS. Hand-written words are matched by their spelling.
const SMALL = /^(a|az|nem|meg|fel|be|el|ide)$/;           // parts of longer entries ("a kádba", "vedd fel"), not what they are about
const about = hu => { const t = tok(hu), main = t.filter(x => !SMALL.test(x)); return main.length ? main : t; };
const entry = new Map();
for (const w of words) {
  const t = about(root(w).hu), k = (/ /.test(w.hu) && planned.find(k => k.hu === w.id && t.includes(k.hu))) || planned.find(k => [k.hu, ...k.form.split(",")].some(f => f && about(f).some(x => t.includes(x))));
  if (k && !entry.has(k.key)) entry.set(k.key, root(w).id);
}
// A spelling -> [word id, twin number]. Later lessons look up what a form is a form of.
const spelled = new Map();
const spell = (hu, id, twin = "") => { const k = hu.toLowerCase() + (twin && `#${twin}`); if (!spelled.has(k)) spelled.set(k, id); };
for (const k of planned) if (entry.has(k.key)) [k.hu, ...k.form.split(",")].filter(Boolean).flatMap(f => [f.trim(), ...about(f)]).forEach(f => spell(f, entry.get(k.key)));
words.forEach(w => tok(w.hu).length === 1 && spell(w.hu, root(w).id));
const wordId = (hu, twin, at) => spelled.get(hu.toLowerCase() + (twin ? `#${twin}` : "")) || spelled.get(hu.toLowerCase()) || fail(`${at}: no word for "${hu}"`);
const newId = (hu, twin = "") => { let id = slug(hu) + twin, n = 2; while (wordIds.has(id)) id = slug(hu) + "-" + n++; wordIds.add(id); return id; };

const shapes = [], shapeOf = new Map();                   // a known word with a taught ending: { hu, word, by }
const stages = {};
const part = n => stages[n] ||= { WORDS: [], SHAPES: [], SENTENCES: [], WORD_LESSONS: [], PATTERNS: [], MIXES: [], CHATS: [], STORIES: [], TALKS: [], LEVELS: [] };
const addWord = (st, w) => { words.push(w); part(st).WORDS.push(w); };
const addShape = (st, hu, word, by) => { hu = hu.toLowerCase(); if (shapeOf.has(hu) || words.some(w => w.hu === hu && root(w).id === word)) return; const s = { hu, word, by }; shapes.push(s); shapeOf.set(hu, s); part(st).SHAPES.push(s); };

// Only Levels Tom has approved go into the app, and never one ahead of an earlier one that waits.
const every = ["--draft", "--gaps"].includes(process.argv[2]), live = drafted().filter((no, i, all) => every || all.slice(0, i + 1).every(isApproved));
for (const no of live) {
  const level = map.find(l => l.no === no), st = level.stage, out = part(st), audio = `s${st}`;
  const steps = readLesson(no, (at, text) => fail(`${at}: ${text}`));
  // Known words in a form the app has no entry for: zokni when "zoknid" was taught, szép when "de szép" was.
  // meg on its own (Ki ette meg?) belongs to its verb, so it stands for no word. So does el (Pakoljunk el!), and the others like them.
  const plain = l => tok(l.hu).forEach((t, i) => {
    if (l.sense[i] || words.some(w => w.hu === t || w.also?.includes(t))) return;
    if (spelled.has(t)) addShape(st, t, spelled.get(t), "");
    else if ((t === "meg" || (st > 3 && /^(el|le|fel|be|össze)$/.test(t))) && steps.length && map.indexOf(level) >= map.findIndex(x => x.steps.some(s => s.id === "done-it"))) addShape(st, t, "", "done-it");
  });
  const say = l => {
    const old = sentences.get(l.hu);
    if (old) return old.id;
    const id = `${audio}-${slug(l.hu)}`;
    if (sentenceIds.has(id)) fail(`${l.at}: "${l.hu}" and "${sentenceIds.get(id)}" get the same id`);
    plain(l);
    const p = { id, act: l.act, hu: l.hu, pr: pronounce(l.hu), en: l.en, audio };
    if (l.also.length) p.accept = l.also;
    if (Object.keys(l.sense).length) p.sense = l.sense;
    if (recorded.has(l.hu)) p.clip = recorded.get(l.hu);
    sentences.set(l.hu, p); sentenceIds.set(id, l.hu); out.SENTENCES.push(p);
    return id;
  };
  // A line someone else says. The id holds the voice and the words, so the same line is recorded once.
  // Up to Stage 3 every grown-up had the learner's own voice, and those clips are kept.
  const voiceOf = (l, chat) => {
    const known = Object.keys(SPEAKERS).find(k => SPEAKERS[k].includes(l.who));
    if (!l.who) return chat ? "child" : "parent";
    if (level.stage < 4) return known === "child" && !chat ? "child" : "parent";
    return known || fail(`${l.at}: "${l.who}" has no voice in src/shared/people.mjs`);
  };
  const hear = (l, chat) => {
    const who = voiceOf(l, chat);
    plain(l);
    return { id: `${{ child: "c", parent: "p", man: "m", woman: "w" }[who]}-${slug(l.hu)}`, who, ...(l.who ? { name: l.who } : {}), hu: l.hu, pr: pronounce(l.hu), en: l.en, ...(Object.keys(l.sense).length ? { sense: l.sense } : {}) };
  };
  // Missing-word questions: a word with an ending, and wrong choices from the same word.
  const gapsFor = (s, ids, want) => {
    const own = new Set([...s.forms, ...s.built].map(f => f.hu.toLowerCase())), found = [];
    for (const id of ids) {
      const p = [...sentences.values()].find(x => x.id === id), list = [];
      tok(p.hu).forEach((t, i) => {
        const shown = p.hu.replace(/[!?.,:;]/g, "").split(/\s+/)[i];
        if (p.hu.split(shown).length !== 2) return;
        const like = w => /^[A-ZÁÉÍÓÖŐÚÜŰ]/.test(shown) ? cap(w) : w;
        const set = s.gaps.find(g => g[0] === t);
        if (set) return void list.push({ gap: [id, shown, set[1].map(like)], rank: 0 });
        const w = words.find(x => x.hu === t && x.form), sh = shapeOf.get(t);
        if (p.sense?.[i] || (!w && !(sh && sh.by))) return;
        const word = w ? root(w).id : sh.word;
        const kin = [...new Set([...words.filter(x => root(x).id === word).map(x => x.hu), ...shapes.filter(x => x.word === word).map(x => x.hu), ...planned.filter(k => entry.get(k.key) === word).map(k => k.hu)])]
          .filter(x => x !== t && !x.includes(" ") && !x.endsWith(t) && !t.endsWith(x) && x !== "az" && x !== "a");
        if (kin.length) list.push({ gap: [id, shown, kin.slice(0, 2).map(like)], rank: own.has(t) ? 1 : 2 });
      });
      list.sort((a, b) => a.rank - b.rank);
      if (list[0]) found.push(list[0]);
    }
    return found.sort((a, b) => a.rank - b.rank).slice(0, want).map(x => x.gap);
  };
  // Lines where a known word wears an ending for the first time: the app plays them before it asks.
  const freshIn = s => { const f = s.said.filter(l => [...s.forms, ...s.built].some(b => tok(l.hu).includes(b.hu.toLowerCase()))).map(say); return f.length ? { fresh: f } : {}; };
  const path = [];
  for (const s of steps) {
    const plan = level.steps.find(x => x.id === s.id), fresh = [];
    for (const w of plan?.words || []) {
      const twin = w.key.match(/#(\d)/)?.[1] || "", forms = w.form ? w.form.split(",").map(f => f.trim()) : [w.hu];
      let base = null;
      forms.forEach((hu, i) => {
        const id = newId(hu, twin), e = { id, hu, pr: pronounce(hu), en: w.formEn[i] || w.en, audio };
        if (base) e.form = base; else { base = id; entry.set(w.key, id); }
        if (twin && hu === w.hu) e.twin = twin;
        // An ending may have made the same spelling already: megbán gave megbánt (was sorry) before megbánt (hurt) was taught.
        // The word itself wins from here on, so megbántani is a form of the right one.
        if (twin && hu === w.hu) spell(hu, base, twin); else if (shapeOf.get(hu.toLowerCase())?.by) spelled.set(hu.toLowerCase(), base); else spell(hu, base);
        addWord(st, e); fresh.push(id);
      });
      if (!forms.includes(w.hu)) { spell(w.hu, base, twin); if (!twin) addShape(st, w.hu, base, ""); }
      if (/ /.test(w.hu)) about(w.hu).forEach(x => spell(x, base));   // légy szíves: "légy" alone is known too, and "jutott" is a form of eszébe jut
    }
    const taughtForms = s.forms.filter(f => !fresh.some(id => words.find(w => w.id === id).hu === f.hu)).map(f => {
      const word = wordId(f.of, f.twin, f.at), id = newId(f.hu);
      addWord(st, { id, hu: f.hu, pr: pronounce(f.hu), en: f.en, form: word, audio }); spell(f.hu, word);
      return id;
    });
    s.built.forEach(b => { const word = wordId(b.of, b.twin, b.at); addShape(st, b.hu, word, b.by); spell(b.hu, word); });
    const head = { id: s.id, title: s.title, sub: s.sub || fail(`${s.at}: no sub line`), topic: s.topic };
    // A picture to open on. Chats, stories and Your own words set theirs below, with a frame for each line.
    if (s.scene && "wpxb".includes(s.kind)) Object.assign(head, { picture: s.scene }, s.frame ? { frame: s.frame } : {});
    if (s.kind === "w") {
      out.WORD_LESSONS.push({ ...head, words: fresh, ...(taughtForms.length ? { forms: taughtForms } : {}), phrases: s.said.map(say), ...freshIn(s) });
      path.push(["w", s.id]);
    } else if (s.kind === "p") {
      const ids = s.said.map(say), ends = [...s.forms.map(f => [f.of, f.hu]), ...s.built.filter(b => b.by === s.id).map(b => [b.of, b.hu])];
      const pairs = s.pairs.length ? s.pairs : ends.length ? ends.slice(0, 5) : s.said.slice(0, 2).map(l => ["", l.hu]);
      out.PATTERNS.push({ ...head, forms: [...fresh, ...taughtForms], ...(s.gaps.length ? { small: true } : {}), idea: s.note, pairs, meet: ids.slice(0, 3), gaps: gapsFor(s, ids, 4), make: ids.slice(2) });
      path.push(["p", s.id]);
    } else if (s.kind === "x" || s.kind === "b") {
      const ids = s.said.map(say);
      out.MIXES.push({ ...head, ...(s.kind === "b" ? { back: true } : {}), ...(s.note ? { note: s.note } : {}), use: ids, ...freshIn(s), gaps: gapsFor(s, ids, s.kind === "b" ? 4 : 3) });
      path.push(["x", s.id]);
    } else if (s.kind === "c") {
      const turns = turnsOf(s), lines = [...new Map(turns.map(t => hear(t.says, true)).map(l => [l.id, l])).values()];
      const play = turns.map((t, i) => ({
        says: hear(t.says, true).id, frame: t.says.frame || (i ? turns[i - 1].replies[0].frame : t.replies[0].frame),
        replies: t.replies.map(r => ({ s: say(r), frame: r.frame, ...(i + 1 < turns.length ? { next: i + 1 } : { end: true }), note: r.note })),
      }));
      out.CHATS.push({ ...head, audio, picture: s.scene, intro: s.intro, lines, turns: play, tonight: tonightOf(s).map(say) });
      path.push(["c", s.id]);
    } else if (s.kind === "t") {
      out.STORIES.push({ ...head, audio, picture: s.scene, ...(s.keys ? { keys: s.keys.map(w => wordId(w, "", s.at)) } : {}), lines: s.heard.map(l => ({ ...hear(l, false), frame: l.frame })), ask: s.questions.map(q => ({ q: q.q, right: q.answers[0], wrong: q.answers.slice(1) })) });
      path.push(["t", s.id]);
    } else if (s.kind === "o") {
      const frame = s.lines.find(l => l.frame)?.frame || PICTURES[s.scene]?.frames[0] || fail(`${s.at}: no picture "${s.scene}"`);
      out.TALKS.push({ ...head, audio, picture: s.scene, prompt: s.prompt, ...(s.lean ? { lean: s.lean.map(w => wordId(w, "", s.at)) } : {}), lines: s.lines.map(l => ({ ...hear(l, false), part: l.act, frame })) });
      path.push(["o", s.id]);
    } else fail(`${s.at}: can't build a step of kind ${s.kind}`);
  }
  out.LEVELS.push({ id: level.id, title: level.title, sub: cap(level.can), steps: path });
}

// Clips the voice can't say clearly. The app uses the phone's own Hungarian voice for them.
const NO_CLIP = new Set(fs.readFileSync(path.join(ROOT, "docs/curriculum/lessons/no-clip.txt"), "utf8").split("\n").filter(l => l && !l.startsWith("#")).map(l => l.split(/\s/)[0]));
const quiet = x => ({ ...x, ...(NO_CLIP.has(`${x.audio}/${x.id}`) ? { noClip: true } : {}), ...(x.lines ? { lines: x.lines.map(l => NO_CLIP.has(`${x.audio}/${l.id}`) ? { ...l, noClip: true } : l) } : {}) });
const lines = list => list.map(x => `  ${JSON.stringify(quiet(x))},`).join("\n");
const stageOf = n => {
  const text = fs.readFileSync(path.join(ROOT, `docs/curriculum/course-map/stage-${n}.md`), "utf8");
  return { id: `stage-${n}`, title: text.match(/^# Stage \d: (.+)$/m)[1], can: cap(text.match(/Goal: (.+)$/m)[1]), ...(+n > 3 ? { planned: map.filter(l => l.stage === +n).length } : {}) };
};
function write(n) {
  const p = stages[n], before = Object.keys(stages).filter(k => +k < +n);
  const refs = (list, keys) => list.map(x => ({ ...x, ...Object.fromEntries(keys.map(k => [k, x[k]])) }));
  // A step may use a line from any earlier Stage. One that is nowhere would be built as an empty line, so stop.
  const here = new Set([...s2.SENTENCES, ...Object.keys(stages).filter(k => +k <= +n).flatMap(k => stages[k].SENTENCES)].map(x => x.id));
  const S = ids => (ids.forEach(i => here.has(i) || fail(`stage ${n}: no sentence "${i}"`)), `S(${ids.map(i => JSON.stringify(i)).join(",")})`);
  const block = (name, list, keys) => `export const ${name}=[\n${refs(list, keys).map(x => "  {" + Object.entries(x).map(([k, v]) => `${JSON.stringify(k)}:${keys.includes(k) ? S(v) : JSON.stringify(v)}`).join(",") + "},").join("\n")}\n];`;
  const stage = FIRST[n] ? "" : `export const STAGE=${JSON.stringify(stageOf(n))};\n`;
  return `// Made by scripts/build-lessons.mjs from docs/curriculum/lessons/${n}.*.md. Don't edit: change the draft, review it, and build again.
export const from=${JSON.stringify(live.filter(d => d.startsWith(`${n}.`)))};
${stage}export const WORDS=[\n${lines(p.WORDS)}\n];
// A known word with a taught ending. \`by\` is the pattern that taught the ending; empty for the plain dictionary form.
export const SHAPES=[\n${lines(p.SHAPES)}\n];
export const SENTENCES=[\n${lines(p.SENTENCES)}\n];
const S=(...ids)=>ids.map(id=>EARLIER[id]||SENTENCES.find(s=>s.id===id));
${block("WORD_LESSONS", p.WORD_LESSONS, ["phrases"])}
${block("PATTERNS", p.PATTERNS, ["meet", "make"])}
${block("MIXES", p.MIXES, ["use"])}
export const CHATS=[\n${lines(p.CHATS)}\n];
export const STORIES=[\n${lines(p.STORIES)}\n];
${p.TALKS.length ? `export const TALKS=[\n${lines(p.TALKS)}\n];\n` : ""}export const LEVELS=[\n${lines(p.LEVELS)}\n];
`.replace("const S=(", `import {SENTENCES as OLD} from "../stage-2.mjs";${before.map(k => `\nimport {SENTENCES as OLD${k}} from "./stage-${k}.mjs";`).join("")}\nconst EARLIER=Object.fromEntries([...OLD${before.map(k => `,...OLD${k}`).join("")}].map(s=>[s.id,s]));\nconst S=(`);
}
// The list of every step from Stage 3 on, which the app always has (ADR 0016). `show` holds the words that stand for a step in
// the lesson list: those with a picture, or all of them. stepWords() in App.jsx picks the same ones once the Stage is loaded.
function writeOutline() {
  const byId = new Map(words.map(w => [w.id, w.hu])), plain = list => [...new Set(list)].map(hu => [hu, hu]), named = ids => ids.map(id => [id, byId.get(id) || fail(`outline: no word "${id}"`)]);
  const show = (kind, x) => kind === "w" ? named(x.words) : kind === "p" ? (x.forms.length ? named(x.forms) : x.pairs.map(([, hu]) => [hu, hu])) : kind === "x" ? plain(x.gaps.map(g => g[1])) : [];
  const out = Object.keys(stages).filter(n => !FIRST[n]).map(n => {
    const p = stages[n], kinds = { w: p.WORD_LESSONS, p: p.PATTERNS, x: p.MIXES, c: p.CHATS, t: p.STORIES, o: p.TALKS };
    return { stage: stageOf(n), levels: p.LEVELS, words: p.WORDS.length,
      steps: p.LEVELS.flatMap(l => l.steps).map(([kind, id]) => { const x = kinds[kind].find(x => x.id === id); return { kind, id, title: x.title, ...(x.picture ? { picture: x.picture } : {}), show: show(kind, x) }; }) };
  });
  return `// Made by scripts/build-lessons.mjs. Don't edit. The lesson list for Stages loaded later: names, pictures and a few words.\nexport const OUTLINE=[\n${out.map(o => `{"stage":${JSON.stringify(o.stage)},"words":${o.words},\n"levels":[\n${o.levels.map(l => "  " + JSON.stringify(l)).join(",\n")}\n],"steps":[\n${o.steps.map(s => "  " + JSON.stringify(s)).join(",\n")}\n]}`).join(",\n")}\n];\n`;
}
const mode = process.argv[2], stale = [];
if (mode === "--gaps") for (const p of Object.values(stages)) for (const x of [...p.PATTERNS, ...p.MIXES]) console.log(`${x.id}: ${x.gaps.map(([id, w, wrong]) => `${sentenceIds.get(id).replace(w, `[${w}/${wrong.join("/")}]`)}`).join("  ") || "NONE"}`);
else {
  if (mode !== "--draft") drafted().filter(no => !isReviewed(no)).forEach(no => stale.push(`${no} has not been reviewed since it was last changed (hungarian-teacher skill)`));
  for (const n of Object.keys(stages)) {
    const file = path.join(OUT, `stage-${n}.mjs`), text = write(n);
    if (mode === "--check") { if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== text) stale.push(`src/content/built/stage-${n}.mjs does not match its drafts: run node scripts/build-lessons.mjs`); }
    else if (!stale.length) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(file, text); console.log(`stage ${n}: ${stages[n].LEVELS.length} Levels, ${stages[n].WORDS.length} words and forms, ${stages[n].SHAPES.length} words with endings, ${stages[n].SENTENCES.length} sentences, ${(text.length / 1024).toFixed(0)} KB`); }
  }
  const file = path.join(OUT, "outline.mjs"), text = writeOutline();
  if (mode === "--check") { if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== text) stale.push("src/content/built/outline.mjs does not match the drafts: run node scripts/build-lessons.mjs"); }
  else if (!stale.length) { fs.writeFileSync(file, text); console.log(`lesson list: ${(text.length / 1024).toFixed(0)} KB`); }
  if (stale.length) { console.error(stale.join("\n")); process.exit(1); }
  if (mode === "--check") console.log("Built lessons match their reviewed drafts");
  if (live.length < drafted().length) console.log(`Not in the app yet, waiting for Tom: ${drafted().filter(no => !live.includes(no)).join(", ")}`);
}
