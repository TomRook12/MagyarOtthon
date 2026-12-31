#!/usr/bin/env node
// Draws the scene pictures from art/*.ts. Usage, from the repo root:
//   node .claude/skills/scene-art/draw.mjs [scene ...]            check the types, draw, compare with what is shipped
//   node .claude/skills/scene-art/draw.mjs --export [scene ...]   the same, then write public/art/<scene>/<frame>.webp
//                                                                 and public/art/words/<word>.webp, the close-ups cut from them
//   node .claude/skills/scene-art/draw.mjs [--export] words [--only alma,tej]   the words drawn alone (art/wordPics.ts), and words-sheet.png of them all
// A scene is a name like `dinner`, or `sheet` for art/sheet.webp, or `words`. No name means every scene, the sheet and the words.
// Full-size frames, and <scene>-compare.png (shipped above, new below), land in the work folder it prints.
// anidoodle stays outside the repo: it is fetched into the work folder (SCENE_ART_DIR), at one fixed commit.
import { spawn, execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { WORDS } from "../../../src/content/index.mjs";
import { closeUp, PICTURES } from "../../../src/shared/pictures.mjs";
import { WORD_PICTURES } from "../../../src/shared/word-pictures.mjs";

const REPO = resolve(import.meta.dirname, "../../.."), ART = join(REPO, "art"), PUB = join(REPO, "public/art");
const WORK = resolve(process.env.SCENE_ART_DIR ?? join(homedir(), ".cache/magyar-scene-art"));
const ENGINE = join(WORK, "anidoodle"), STAGE = join(WORK, "stage"), OUT = join(WORK, "out"), CORE = join(STAGE, "src/canvas-core");
const COMMIT = "4c782c89199ed27ab6394b9b1a744eb61e9fc159"; // anidoodle 0.10.2
const die = (m) => { console.error(m); process.exit(1); };

const all = readdirSync(ART).filter((f) => f.endsWith("Scene.ts")).map((f) => f.slice(0, -8)).sort();
const argv = process.argv.slice(2), onlyAt = argv.indexOf("--only"), only = onlyAt < 0 ? null : argv.splice(onlyAt, 2)[1].split(",");
const args = argv, exporting = args.includes("--export"), bad = args.filter((a) => a.startsWith("--") && a !== "--export");
if (bad.length) die(`Unknown option ${bad[0]}`);
let names = args.filter((a) => !a.startsWith("--")); if (!names.length) names = [...all, "sheet", "words"];
names.forEach((n) => { if (n !== "sheet" && n !== "words" && !all.includes(n)) die(`No art/${n}Scene.ts. There are: ${all.join(", ")}, sheet, words`); });

// ── the work folder ──
if (!existsSync(join(STAGE, "node_modules/typescript"))) {
  console.log(`Setting up ${WORK} (once)`); mkdirSync(WORK, { recursive: true });
  const run = (c, a, cwd) => execFileSync(c, a, { cwd, stdio: ["ignore", "ignore", "inherit"] });
  if (!existsSync(ENGINE)) { run("git", ["init", "-q", ENGINE], WORK); run("git", ["remote", "add", "origin", "https://github.com/alexgreensh/anidoodle"], ENGINE); }
  run("git", ["fetch", "-q", "--depth", "1", "origin", COMMIT], ENGINE); run("git", ["checkout", "-q", COMMIT], ENGINE);
  if (!existsSync(join(STAGE, "package.json"))) run("node", [join(ENGINE, "skills/anidoodle/engine/tools/scaffold.mjs"), STAGE, "--still", "bathScene", "--size", "1080x1000"], WORK);
  run("npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"], STAGE);
}
const need = createRequire(join(STAGE, "package.json"));
if (!process.env.CHROME_PATH && existsSync("/opt/pw-browsers/chromium")) process.env.CHROME_PATH = "/opt/pw-browsers/chromium";

// ── types first: this is what stops a person with no legs ──
readdirSync(CORE).filter((f) => /^(\w+Scene|cast|props|propSheet|wordPics)\.ts$/.test(f)).forEach((f) => rmSync(join(CORE, f)));
const mine = readdirSync(ART).filter((f) => f.endsWith(".ts")); mine.forEach((f) => cpSync(join(ART, f), join(CORE, f)));
writeFileSync(join(STAGE, "tsconfig.art.json"), JSON.stringify({ extends: "./tsconfig.json", include: ["src/fonts.d.ts"], files: mine.map((f) => `src/canvas-core/${f}`) }));
try { execFileSync("node", [need.resolve("typescript/bin/tsc"), "--noEmit", "-p", "tsconfig.art.json"], { cwd: STAGE, encoding: "utf8" }); } catch (e) {
  const msg = String(e.stdout ?? e), noLegs = /'legs' is missing|property 'legs'/i.test(msg);
  die(`${msg.replaceAll("src/canvas-core/", "art/")}\nNothing was drawn.${noLegs ? '\nA person has no `legs`. Say "stand" or "sit"; only when nothing below shows the floor, { hiddenBy: "the sofa" }.' : ""}`);
}

// ── draw, a few scenes at a time ──
if (!only) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
// The words drawn alone. The list in src/shared is what the app reads, so the two must agree.
const alone = names.includes("words") ? [...readFileSync(join(ART, "wordPics.ts"), "utf8").match(/film\("[^"]*",\s*\[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
if (alone.length && alone.join() !== WORD_PICTURES.join()) die("art/wordPics.ts and src/shared/word-pictures.mjs must list the same words, in the same order");
(only ?? []).forEach((w) => { if (!alone.includes(w)) die(`No word picture "${w}"`); });
const wanted = only ?? alone;
names = names.filter((n) => n !== "words");
const jobs = names.map((n) => {
  const file = n === "sheet" ? "propSheet" : `${n}Scene`, list = readFileSync(join(ART, `${file}.ts`), "utf8").match(/film\("[^"]*",\s*\[([^\]]*)\]/);
  if (!list) die(`art/${file}.ts: cannot read its list of frames`);
  const frames = [...list[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  // Words shown with a thing from this scene. A crop of the shipped frame would be blurry, so those frames are drawn BIG times larger too.
  const words = WORDS.filter((w) => Array.isArray(w.pic) && PICTURES[w.pic[0]].art === n).map((w) => ({ id: w.id, f: w.pic[1], ...closeUp(PICTURES[w.pic[0]].spots[w.pic[2]]) }));
  words.forEach((w) => { if (!frames.includes(w.f)) die(`Word ${w.id} wants the frame "${w.f}", which art/${file}.ts does not have`); });
  return { n, file, frames, words };
});
const BIG = 5, CLOSE = 800; // how much larger, and the side of a close-up in pixels
const still = (j, frames, out, scale) => new Promise((ok, no) => {
  const p = spawn("node", ["tools/still.mjs", j.file, "--frames", frames.join(","), "--scale", String(scale), "--out", out], { cwd: STAGE }); let log = "";
  p.stdout.on("data", (d) => (log += d)); p.stderr.on("data", (d) => (log += d));
  p.on("close", (c) => (c ? no(new Error(`${j.n} failed to draw:\n${log.slice(-1500)}`)) : ok()));
});
const draw = async (j) => {
  writeFileSync(join(STAGE, `src/hosts/page-${j.file}.ts`), `import { ${j.file} } from "../canvas-core/${j.file}";\nimport { mountFilm } from "./page";\nmountFilm(${j.file});\n`);
  await still(j, j.frames.map((_, i) => i * 30), join(OUT, `${j.n}-{frame}.png`), 1);
  j.frames.forEach((f, i) => renameSync(join(OUT, `${j.n}-${i * 30}.png`), join(OUT, `${j.n}.${f}.png`)));
  if (!j.words.length) return;
  await still(j, [...new Set(j.words.map((w) => j.frames.indexOf(w.f) * 30))], join(OUT, `${j.n}-big-{frame}.png`), BIG);
};
// The words go in batches, so that all four drawers share them.
const batches = []; for (let i = 0; i < wanted.length; i += 8) batches.push(wanted.slice(i, i + 8));
if (wanted.length) writeFileSync(join(STAGE, "src/hosts/page-wordPics.ts"), 'import { wordPics } from "../canvas-core/wordPics";\nimport { mountFilm } from "./page";\nmountFilm(wordPics);\n');
const queue = [...jobs, ...batches]; await Promise.all(Array.from({ length: +(process.env.SCENE_ART_JOBS || 4) }, async () => { while (queue.length) { const j = queue.shift(); if (Array.isArray(j)) await still({ n: "words", file: "wordPics" }, j.map((w) => alone.indexOf(w) * 30), join(OUT, "alone-{frame}.png"), 1); else await draw(j); } })).catch((e) => die(e.message));

// ── compare and export, in the browser, so no image library is needed ──
const { chromium } = need("playwright-core"), browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }), page = await browser.newPage();
const url = (f, t) => (existsSync(f) ? `data:image/${t};base64,${readFileSync(f).toString("base64")}` : null), save = (f, d) => writeFileSync(f, Buffer.from(d.split(",")[1], "base64"));
for (const j of jobs) {
  const sheet = j.n === "sheet", shots = j.frames.map((f) => ({ f, now: url(join(OUT, `${j.n}.${f}.png`), "png"), was: sheet ? null : url(join(PUB, j.n, `${f}.webp`), "webp") }));
  const r = await page.evaluate(async ({ shots, sheet }) => {
    const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; }, W = 1080, H = 1000;
    const board = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true })]; };
    if (sheet) { const [c, x] = board(W * 3, H * Math.ceil(shots.length / 3)); for (const [i, s] of shots.entries()) x.drawImage(await load(s.now), (i % 3) * W, Math.floor(i / 3) * H); return { webp: [c.toDataURL("image/webp", 0.8)] }; }
    const [cmp, cx] = board(shots.length * W / 2, H), webp = [], diff = [];
    for (const [i, s] of shots.entries()) {
      const now = await load(s.now), [c, x] = board(W, H); x.drawImage(now, 0, 0); webp.push(c.toDataURL("image/webp", 0.8)); cx.drawImage(now, i * W / 2, H / 2, W / 2, H / 2);
      if (!s.was) { diff.push("new"); continue; }
      const old = await load(s.was), again = await load(webp[i]), [, y] = board(W, H); y.drawImage(old, 0, 0); cx.drawImage(old, i * W / 2, 0, W / 2, H / 2);
      // WebP against WebP, averaged over 8 x 8 blocks, so compression noise does not count as a change.
      const a = (x.drawImage(again, 0, 0), x.getImageData(0, 0, W, H).data), b = y.getImageData(0, 0, W, H).data; let hit = 0, n = 0;
      for (let v = 0; v + 8 <= H; v += 8) for (let u = 0; u + 8 <= W; u += 8, n++) { const d = [0, 0, 0]; for (let q = 0; q < 64; q++) { const p = ((v + (q >> 3)) * W + u + (q & 7)) * 4; for (let z = 0; z < 3; z++) d[z] += a[p + z] - b[p + z]; } if (Math.max(...d.map(Math.abs)) / 64 > 12) hit++; }
      diff.push(hit ? `${((hit / n) * 100).toFixed(1)}% changed` : "same as shipped");
    }
    return { webp, diff, cmp: cmp.toDataURL("image/png") };
  }, { shots, sheet });
  if (sheet) { save(join(OUT, "sheet.webp"), r.webp[0]); if (exporting) save(join(ART, "sheet.webp"), r.webp[0]); console.log(`sheet: ${exporting ? "art/sheet.webp written" : "drawn"}`); continue; }
  save(join(OUT, `${j.n}-compare.png`), r.cmp); console.log(`${j.n}: ${j.frames.map((f, i) => `${f} ${r.diff[i]}`).join(", ")}`);
  if (exporting) { mkdirSync(join(PUB, j.n), { recursive: true }); j.frames.forEach((f, i) => { if (r.diff[i] !== "same as shipped") save(join(PUB, j.n, `${f}.webp`), r.webp[i]); }); }
}
// ── the close-ups ──
for (const j of jobs) for (const w of j.words) {
  const src = url(join(OUT, `${j.n}-big-${j.frames.indexOf(w.f) * 30}.png`), "png");
  const d = await page.evaluate(async ({ src, w, BIG, CLOSE }) => {
    const i = new Image(); i.src = src; await i.decode(); const c = document.createElement("canvas"); c.width = c.height = CLOSE;
    const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(i, w.x * BIG, w.y * BIG, w.side * BIG, w.side * BIG, 0, 0, CLOSE, CLOSE); return c.toDataURL("image/webp", 0.8);
  }, { src, w, BIG, CLOSE });
  save(join(OUT, `word.${w.id}.webp`), d); if (exporting) { mkdirSync(join(PUB, "words"), { recursive: true }); save(join(PUB, "words", `${w.id}.webp`), d); }
  console.log(`word ${w.id}: ${exporting ? `public/art/words/${w.id}.webp written` : "drawn"}`);
}
// ── the words drawn alone: the middle square, and a sheet of them at two sizes ──
const small = [];
for (const w of wanted) {
  const d = await page.evaluate(async ({ src, CLOSE }) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement("canvas"); c.width = c.height = CLOSE; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(i, 40, 0, 1000, 1000, 0, 0, CLOSE, CLOSE); return c.toDataURL("image/webp", 0.8); }, { src: url(join(OUT, `alone-${alone.indexOf(w) * 30}.png`), "png"), CLOSE });
  save(join(OUT, `word.${w}.webp`), d); if (exporting) { mkdirSync(join(PUB, "words"), { recursive: true }); save(join(PUB, "words", `${w}.webp`), d); } small.push([w, d]);
}
if (small.length) {
  await page.setViewportSize({ width: 1700, height: 900 });
  await page.setContent(`<body style="margin:8px;display:flex;flex-wrap:wrap;gap:10px;font:600 16px sans-serif">${small.map(([w, d]) => `<div style="width:270px">${w}<div style="display:flex;gap:6px;align-items:end"><img src="${d}" width="180"><img src="${d}" width="84"></div></div>`).join("")}`);
  await page.screenshot({ path: join(OUT, "words-sheet.png"), fullPage: true }); console.log(`words: ${small.length} ${exporting ? "written to public/art/words" : "drawn"}; ${join(OUT, "words-sheet.png")}`);
}
await browser.close();
console.log(`${exporting ? "Exported. " : ""}Full-size frames and before/after pictures: ${OUT}`);
