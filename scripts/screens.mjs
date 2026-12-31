#!/usr/bin/env node
// Screen check. Opens the built app (dist/, so run `npm run build` first) and saves what each screen looks
// like: a PNG and the visible text. Covers every path step, Home, Progress, Practice and Settings.
//
//   node scripts/screens.mjs <outDir> [--only <regex>]   save screens into a new folder
//   node scripts/screens.mjs --compare <dirA> <dirB>     list every PNG or text file that differs
//
// Each step is answered on its first screens (up to 12). Same code gives the same output: Math.random is
// seeded, the clock is fake, transitions and sound are off, the service worker is blocked, and the build
// stamp in Settings is masked (it changes with each commit).
import { execSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { LEVELS, MOMENTS, WORDS, SOUND_LESSONS, WORD_LESSONS, PATTERNS, MIXES, CHATS, STORIES, TALKS } from "../src/content/index.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 4180;
const BASE = "/MagyarOtthon/";                        // vite.config.js `base`
const VIEWPORTS = [[375, 620], [390, 760]];
const CONCURRENCY = 4;
const MAX_SCREENS = 12;
const CLOCK = Date.parse("2026-12-29T09:30:00Z");    // a morning, in UTC (the browser's zone below)
const STORAGE_KEY = "magyar-otthon-stats-v3";
const KINDS = { s: SOUND_LESSONS, w: WORD_LESSONS, m: MOMENTS, p: PATTERNS, x: MIXES, c: CHATS, t: STORIES, o: TALKS };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ── Playwright: the pre-installed copy, found from the global modules when it is not local.
function loadPlaywright() {
  try { return createRequire(import.meta.url)("playwright"); }
  catch {
    const global = execSync("npm root -g").toString().trim();
    return createRequire(path.join(global, "screens.js"))("playwright");
  }
}

// ── The path steps, in order, with the level each one sits in.
function pathSteps() {
  return LEVELS.flatMap((level, li) => level.steps.map(([kind, id], si) => {
    const item = KINDS[kind].find(x => x.id === id);
    if (!item) throw new Error(`no content for step ${kind}:${id}`);
    const n = String(li + 1).padStart(2, "0") + "-" + String(si + 1).padStart(2, "0");
    return { name: `step-${n}-${kind}-${id}`, level: level.title, title: item.title, kind, id };
  }));
}

// Stats for the Practice screen: some lines and words fell due on 28 December, so they are due today.
function practiceStats() {
  const lines = {};
  for (const m of MOMENTS.slice(0, 3)) for (const l of m.lines.filter(x => x.who === "parent")) lines[`${m.id}.${l.id}`] = { box: 1, due: "2026-12-28", said: 0 };
  const words = Object.fromEntries(WORDS.slice(0, 3).map(w => [w.id, { box: 1, due: "2026-12-28" }]));
  return { lines, words, days: ["2026-12-28"] };
}

// ── Runs inside every page, before the app. Self-contained: Playwright sends this function's source.
function initPage({ seed, storageKey, stats, css }) {
  let a = seed | 0;                                  // mulberry32, so the same numbers every run
  Math.random = function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // Sound off: a clip ends at once, and there is no speech synthesis.
  HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event("ended")), 0); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak() {}, cancel() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {} } });
  // Animations and transitions off, caret hidden.
  document.addEventListener("DOMContentLoaded", () => { const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); });
  if (stats && localStorage.getItem(storageKey) === null) localStorage.setItem(storageKey, JSON.stringify(stats));
}
const NO_MOTION = "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}";

// Replaces the build stamp in Settings ("Build <sha> · <date>") with a fixed word, in the text and the picture.
function maskBuildStamp() {
  const box = [...document.querySelectorAll("div")].find(d => d.firstChild && d.firstChild.nodeType === 3 && d.firstChild.nodeValue === "Build ");
  if (box) for (const n of box.childNodes) if (n.nodeType === 3 && n.nodeValue !== "Build " && n.nodeValue !== " · ") n.nodeValue = "<build>";
}

// Finds what to press next, and presses it unless `dry`. Returns null when nothing can be pressed.
// Order: a button that moves on (Next, Check, Start…), then the first button that is an answer, then a text box.
function nextAction(dry) {
  const PRIMARY = [/^Check$/, /^Next\b/, /^Finish$/, /^Continue$/, /^Start$/, /^Done$/, /^I said it$/, /^That's my line$/,
    /^Show me( the words)?$/, /^Got it$/, /^Questions$/, /^Learn what to say$/, /^Carry on$/, /^What does it mean\?$/];
  const SKIP_TEXT = /^(✕|←|Report|⚙️|▶|🔊|Skip for now|Record yourself|Recording|Opening|Trial|Can't hear it\?|Start again)/;
  const SKIP_LABEL = /^(Close|Play|Remove|Hear pronunciation|Settings)/;
  const shown = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; };
  const text = el => el.textContent.trim().replace(/\s+/g, " ");
  const label = el => el.getAttribute("aria-label") || text(el);
  const usable = el => !el.disabled && shown(el) && !SKIP_TEXT.test(text(el)) && !SKIP_LABEL.test(label(el)) && !/ Change$/.test(text(el));
  const buttons = [...document.querySelectorAll("button")].filter(usable);
  const press = (el, how) => { if (!dry) el.click(); return { how, label: text(el) || label(el), finish: /^(Next:|Done$)/.test(text(el)) }; };
  for (const re of PRIMARY) {
    const b = buttons.find(el => re.test(text(el)));
    if (b) return press(b, "primary");
  }
  if (buttons.length) return press(buttons[0], "answer");
  const input = [...document.querySelectorAll("input")].find(el => !el.disabled && shown(el) && el.type === "text");
  if (input) {
    if (!dry) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, "x");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    return { how: "typed", label: "x", finish: false };
  }
  return null;
}

// Opens a level's header if it is shut. Its rows appear after React's next update, so they are pressed in a second call.
function openLevel(level) {
  const exact = (el, s) => el.children.length === 0 && el.textContent.trim() === s;
  const hdr = [...document.querySelectorAll("button[aria-expanded]")].find(b => [...b.querySelectorAll("span")].some(s => exact(s, level)));
  if (!hdr) return false;
  if (hdr.getAttribute("aria-expanded") === "false") hdr.click();
  return true;
}

// Presses the step's row, not a level header with the same words. Returns false if there is not exactly one.
function pressStepRow(title) {
  const rows = [...new Set([...document.querySelectorAll("button span")].filter(s => s.children.length === 0 && s.textContent.trim() === title
    && s.closest("button").getAttribute("aria-expanded") === null).map(s => s.closest("button")))];
  if (rows.length !== 1) return false;
  rows[0].click();
  return true;
}

// Presses the first visible button whose text matches `source`. Returns false if none does.
function pressText({ source, flags }) {
  const re = new RegExp(source, flags);
  const b = [...document.querySelectorAll("button")].find(el => !el.disabled && re.test(el.textContent.trim().replace(/\s+/g, " ")));
  if (!b) return false;
  b.click();
  return true;
}

function pressLabel(label) {
  const b = document.querySelector(`button[aria-label="${label}"]`);
  if (!b) return false;
  b.click();
  return true;
}

function pageHasHome() { return !!document.querySelector('nav[aria-label="Main"]'); }
function pageText() { return document.body.innerText; }

// ── Driving one page.
async function settle(page) {
  // Advances the fake clock until the screen stops changing for a moment.
  let last = null, same = 0;
  for (let i = 0; i < 80 && same < 3; i++) {
    await page.clock.runFor(500);
    await sleep(15);
    const h = await page.evaluate(() => { const s = document.body.innerHTML; let x = 5381; for (let k = 0; k < s.length; k++) x = (x * 33 + s.charCodeAt(k)) | 0; return `${x}:${s.length}`; });
    same = h === last ? same + 1 : 0;
    last = h;
  }
}

async function waitFor(page, what) {
  const t0 = Date.now();
  while (!(await page.evaluate(pageHasHome))) {
    if (Date.now() - t0 > 15000) throw new Error(`home screen did not appear (${what})`);
    await sleep(40);
  }
  await settle(page);
}

async function must(page, fn, arg, what) {
  const ok = await page.evaluate(fn, arg);
  if (!ok) throw new Error(`could not ${what}`);
  await settle(page);
}

async function snap(page, dir, n) {
  await page.evaluate(maskBuildStamp);
  const text = await page.evaluate(pageText);
  const png = await page.screenshot({ type: "png" });
  const stem = path.join(dir, String(n).padStart(2, "0"));
  fs.writeFileSync(stem + ".png", png);
  fs.writeFileSync(stem + ".txt", text + "\n");
}

// Answers a screen after another, saving each. Stops at the end of the step, at Home, or at MAX_SCREENS.
async function walk(page, dir, log) {
  let n = 0;
  await snap(page, dir, n++);
  while (n < MAX_SCREENS) {
    let plan = await page.evaluate(nextAction, true);
    for (let k = 0; !plan && k < 10; k++) {        // a clip may still be playing: let the clock run
      await page.clock.runFor(1000);
      await settle(page);
      plan = await page.evaluate(nextAction, true);
    }
    if (!plan || plan.finish) break;               // nothing to do, or the step's last screen is saved
    await page.evaluate(nextAction, false);
    log.push(`${n}: ${plan.how} ${JSON.stringify(plan.label)}`);
    await settle(page);
    await snap(page, dir, n++);
    if (await page.evaluate(pageHasHome)) break;
  }
  fs.writeFileSync(path.join(dir, "actions.txt"), log.join("\n") + "\n");
}

// ── One job = one fresh browser context (own storage, own clock), one screen or one walk.
async function runJob(browser, job, out) {
  const [w, h] = job.viewport;
  const dir = path.join(out, `${w}x${h}`, job.name);
  fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: false, hasTouch: false,
    locale: "en-US", timezoneId: "UTC", serviceWorkers: "block", colorScheme: "light", reducedMotion: "no-preference" });
  try {
    await ctx.addInitScript(initPage, { seed: 20261229, storageKey: STORAGE_KEY, stats: job.stats || null, css: NO_MOTION });
    const page = await ctx.newPage();
    await page.clock.install({ time: CLOCK });
    await page.clock.pauseAt(CLOCK + 1000);
    // Only the app itself: a blocked outside request could hold up the page.
    await page.route(u => u.hostname !== "127.0.0.1", r => r.abort());
    await page.goto(`http://127.0.0.1:${PORT}${BASE}`);
    await waitFor(page, job.name);
    await job.run(page, dir);
  } finally {
    await ctx.close();
  }
}

const jobs = (steps, viewport) => {
  const base = { viewport };
  const list = [
    { ...base, name: "home", run: async (page, dir) => snap(page, dir, 0) },
    { ...base, name: "progress", run: async (page, dir) => {
      await must(page, pressText, { source: "^Progress", flags: "" }, "open Progress");
      await snap(page, dir, 0);
    } },
    { ...base, name: "settings", run: async (page, dir) => {
      await must(page, pressLabel, "Settings", "open Settings");
      await snap(page, dir, 0);
    } },
    { ...base, name: "practice", stats: practiceStats(), run: async (page, dir) => {
      await must(page, pressText, { source: "^Progress", flags: "" }, "open Progress");
      await must(page, pressText, { source: "^Practise \\d+ items? due today$", flags: "" }, "start Practice");
      await walk(page, dir, []);
    } },
  ];
  for (const s of steps) list.push({ ...base, name: s.name, run: async (page, dir) => {
    await must(page, pressText, { source: "^Lessons$", flags: "" }, "open Lessons");
    await must(page, openLevel, s.level, `open the level of ${s.title}`);
    await must(page, pressStepRow, s.title, `open ${s.title}`);
    await walk(page, dir, []);
  } });
  return list;
};

async function saveScreens(out, only) {
  if (fs.existsSync(out) && fs.readdirSync(out).length) throw new Error(`${out} is not empty: choose a new folder`);
  const steps = pathSteps().filter(s => !only || only.test(s.name));
  const all = VIEWPORTS.flatMap(vp => jobs(steps, vp).filter(j => !only || only.test(j.name)));
  const { chromium } = loadPlaywright();
  const server = await startPreview();
  // Software rendering. On the GPU path, the anti-aliased edges of small round controls (the play button on practice
  // step 09) varied by 1-2 pixels between runs of the same code. This removes most of that, not all: an occasional
  // 1-2 pixel difference (at most 5 of 255 in one channel) still appears on one or two screens, also on unchanged code.
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-gpu-compositing"] });
  const errors = [];
  try {
    let next = 0;
    const worker = async () => {
      while (next < all.length) {
        const job = all[next++];
        try { await runJob(browser, job, out); }
        catch (e) {
          errors.push(`${job.viewport.join("x")} ${job.name}: ${e.message}`);
          const dir = path.join(out, `${job.viewport.join("x")}`, job.name);
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, "ERROR.txt"), e.stack + "\n");
        }
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  } finally {
    await browser.close();
    server.kill();
  }
  console.log(`saved ${all.length} screen sets to ${out}`);
  if (errors.length) { console.log(`${errors.length} failed:\n${errors.join("\n")}`); process.exitCode = 1; }
}

// vite preview of dist/ on PORT, up when it answers.
async function startPreview() {
  if (!fs.existsSync(path.join(ROOT, "dist/index.html"))) throw new Error("no dist/ folder: run npm run build first");
  const vite = path.join(ROOT, "node_modules/vite/bin/vite.js");
  const child = spawn(process.execPath, [vite, "preview", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"],
    { cwd: ROOT, stdio: "ignore" });
  for (let i = 0; i < 150; i++) {
    try { if ((await fetch(`http://127.0.0.1:${PORT}${BASE}`)).ok) return child; } catch { /* not yet */ }
    await sleep(100);
  }
  child.kill();
  throw new Error("vite preview did not start");
}

// ── Compare: every PNG or text file in either folder, by path. Lists the ones that differ or are missing.
function listFiles(root) {
  const out = [];
  const walkDir = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walkDir(p);
      else if (/\.(png|txt)$/.test(e.name)) out.push(path.relative(root, p));
    }
  };
  walkDir(root);
  return out.sort();
}
const hash = f => createHash("sha256").update(fs.readFileSync(f)).digest("hex");

function compare(a, b) {
  const fa = new Set(listFiles(a)), fb = new Set(listFiles(b));
  const all = [...new Set([...fa, ...fb])].sort();
  const differ = [];
  for (const f of all) {
    if (!fa.has(f)) differ.push(`only in ${b}: ${f}`);
    else if (!fb.has(f)) differ.push(`only in ${a}: ${f}`);
    else if (hash(path.join(a, f)) !== hash(path.join(b, f))) differ.push(`differs: ${f}`);
  }
  console.log(`${all.length} files compared, ${differ.length} differ`);
  for (const d of differ) console.log(d);
  process.exitCode = differ.length ? 1 : 0;
}

// ── Main.
const argv = process.argv.slice(2);
if (argv[0] === "--compare") {
  if (argv.length !== 3) { console.error("usage: screens.mjs --compare <dirA> <dirB>"); process.exit(2); }
  compare(path.resolve(argv[1]), path.resolve(argv[2]));
} else if (argv[0]) {
  const i = argv.indexOf("--only");
  const only = i >= 0 ? new RegExp(argv[i + 1]) : null;
  await saveScreens(path.resolve(argv[0]), only);
} else {
  console.error("usage: screens.mjs <outDir> [--only <regex>] | screens.mjs --compare <dirA> <dirB>");
  process.exit(2);
}
