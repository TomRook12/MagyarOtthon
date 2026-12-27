#!/usr/bin/env node
// Draws the scene pictures from art/*.ts. Usage, from the repo root:
//   node .claude/skills/scene-art/draw.mjs [scene ...]            check the types, draw, compare with what is shipped
//   node .claude/skills/scene-art/draw.mjs --export [scene ...]   the same, then write public/art/<scene>/<frame>.webp
// A scene is a name like `dinner`, or `sheet` for art/sheet.webp. No name means every scene and the sheet.
// Full-size frames, and <scene>-compare.png (shipped above, new below), land in the work folder it prints.
// anidoodle stays outside the repo: it is fetched into the work folder (SCENE_ART_DIR), at one fixed commit.
import { spawn, execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const REPO = resolve(import.meta.dirname, "../../.."), ART = join(REPO, "art"), PUB = join(REPO, "public/art");
const WORK = resolve(process.env.SCENE_ART_DIR ?? join(homedir(), ".cache/magyar-scene-art"));
const ENGINE = join(WORK, "anidoodle"), STAGE = join(WORK, "stage"), OUT = join(WORK, "out"), CORE = join(STAGE, "src/canvas-core");
const COMMIT = "4c782c89199ed27ab6394b9b1a744eb61e9fc159"; // anidoodle 0.10.2
const die = (m) => { console.error(m); process.exit(1); };

const all = readdirSync(ART).filter((f) => f.endsWith("Scene.ts")).map((f) => f.slice(0, -8)).sort();
const args = process.argv.slice(2), exporting = args.includes("--export"), bad = args.filter((a) => a.startsWith("--") && a !== "--export");
if (bad.length) die(`Unknown option ${bad[0]}`);
let names = args.filter((a) => !a.startsWith("--")); if (!names.length) names = [...all, "sheet"];
names.forEach((n) => { if (n !== "sheet" && !all.includes(n)) die(`No art/${n}Scene.ts. There are: ${all.join(", ")}, sheet`); });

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
readdirSync(CORE).filter((f) => /^(\w+Scene|cast|props|propSheet)\.ts$/.test(f)).forEach((f) => rmSync(join(CORE, f)));
const mine = readdirSync(ART).filter((f) => f.endsWith(".ts")); mine.forEach((f) => cpSync(join(ART, f), join(CORE, f)));
writeFileSync(join(STAGE, "tsconfig.art.json"), JSON.stringify({ extends: "./tsconfig.json", include: ["src/fonts.d.ts"], files: mine.map((f) => `src/canvas-core/${f}`) }));
try { execFileSync("node", [need.resolve("typescript/bin/tsc"), "--noEmit", "-p", "tsconfig.art.json"], { cwd: STAGE, encoding: "utf8" }); } catch (e) {
  const msg = String(e.stdout ?? e), noLegs = /'legs' is missing|property 'legs'/i.test(msg);
  die(`${msg.replaceAll("src/canvas-core/", "art/")}\nNothing was drawn.${noLegs ? '\nA person has no `legs`. Say "stand" or "sit"; only when nothing below shows the floor, { hiddenBy: "the sofa" }.' : ""}`);
}

// ── draw, a few scenes at a time ──
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const jobs = names.map((n) => {
  const file = n === "sheet" ? "propSheet" : `${n}Scene`, list = readFileSync(join(ART, `${file}.ts`), "utf8").match(/film\("[^"]*",\s*\[([^\]]*)\]/);
  if (!list) die(`art/${file}.ts: cannot read its list of frames`);
  return { n, file, frames: [...list[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) };
});
const draw = (j) => new Promise((ok, no) => {
  writeFileSync(join(STAGE, `src/hosts/page-${j.file}.ts`), `import { ${j.file} } from "../canvas-core/${j.file}";\nimport { mountFilm } from "./page";\nmountFilm(${j.file});\n`);
  const p = spawn("node", ["tools/still.mjs", j.file, "--frames", j.frames.map((_, i) => i * 30).join(","), "--out", join(OUT, `${j.n}-{frame}.png`)], { cwd: STAGE }); let log = "";
  p.stdout.on("data", (d) => (log += d)); p.stderr.on("data", (d) => (log += d));
  p.on("close", (c) => { if (c) return no(new Error(`${j.n} failed to draw:\n${log.slice(-1500)}`)); j.frames.forEach((f, i) => renameSync(join(OUT, `${j.n}-${i * 30}.png`), join(OUT, `${j.n}.${f}.png`))); ok(); });
});
const queue = [...jobs]; await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await draw(queue.shift()); })).catch((e) => die(e.message));

// ── compare and export, in the browser, so no image library is needed ──
const { chromium } = need("playwright-core"), browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }), page = await browser.newPage();
const url = (f, t) => (existsSync(f) ? `data:image/${t};base64,${readFileSync(f).toString("base64")}` : null), save = (f, d) => writeFileSync(f, Buffer.from(d.split(",")[1], "base64"));
for (const j of jobs) {
  const sheet = j.n === "sheet", shots = j.frames.map((f) => ({ f, now: url(join(OUT, `${j.n}.${f}.png`), "png"), was: sheet ? null : url(join(PUB, j.n, `${f}.webp`), "webp") }));
  const r = await page.evaluate(async ({ shots, sheet }) => {
    const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; }, W = 1080, H = 1000;
    const board = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true })]; };
    if (sheet) { const [c, x] = board(W * 3, H * 2); for (const [i, s] of shots.entries()) x.drawImage(await load(s.now), (i % 3) * W, Math.floor(i / 3) * H); return { webp: [c.toDataURL("image/webp", 0.8)] }; }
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
await browser.close();
console.log(`${exporting ? "Exported. " : ""}Full-size frames and before/after pictures: ${OUT}`);
