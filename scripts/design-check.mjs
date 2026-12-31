// The design gate: every rule the app is held to, run on the lesson drafts before Tom reads them and before anything is built.
//   node scripts/design-check.mjs         the plan and every draft
//   node scripts/design-check.mjs 6.6     the same, but fails only for that Level. Several Levels: 5.1 5.2 5.3
// Four parts: the course map (is there room to bring every word back?), the draft rules, the pace of returning words, and
// the app's own rules (validate-curriculum.mjs) on a trial copy of the app made from the drafts. src/ is never touched.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { drafted, readLesson } from "./lesson-format.mjs";
import { readMap } from "./course-map.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), picked = process.argv.slice(2), only = picked.join(", "), mineToo = no => !only || picked.includes(no);
for (const no of picked) if (!drafted().includes(no)) { console.error(`No draft ${no}`); process.exit(1); }
const run = (args, env = {}) => new Promise(done => {
  const p = spawn(process.execPath, args.map((a, i) => i ? a : path.join(ROOT, "scripts", a)), { env: { ...process.env, ...env } }), got = { out: "", err: "" };
  p.stdout.setEncoding("utf8").on("data", d => got.out += d); p.stderr.setEncoding("utf8").on("data", d => got.err += d);
  p.on("close", code => done({ ok: !code, out: got.out.trim(), err: got.err.trim() }));
});
let failed = 0;
const part = (name, ok, text) => { if (!ok) failed++; console.log(`${ok ? "OK  " : "FAIL"} ${name}${!ok && text ? `\n${text.split("\n").map(l => `     ${l}`).join("\n")}` : ""}`); };

// The parts don't depend on each other, so they run side by side: the trial copy, and the rest three at a time.
const jobs = [["course-map.mjs"], ...["", "pace"].flatMap(kind => (only ? picked : [""]).map(no => ["check-lessons.mjs", kind, no].filter(Boolean)))], results = [];
const quick = Promise.all([0, 1, 2].map(async k => { for (let i = k; i < jobs.length; i += 3) results[i] = await run(jobs[i]); }));
let last, r, notes = "";
const late = (...a) => { last = a; };

// A trial copy of src/, with every draft built into it and every Stage on the path.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "magyar-design-")), src = path.join(dir, "src");
try {
  fs.cpSync(path.join(ROOT, "src"), src, { recursive: true });
  const built = await run(["build-lessons.mjs", "--draft"], { BUILT_DIR: path.join(src, "content/built") });
  if (!built.ok) late("4. The app's rules", false, built.err.split("\n").filter(l => /Error|error/.test(l)).slice(0, 3).join("\n") || built.err);
  else {
    const index = path.join(src, "content/index.mjs"), stages = [...new Set(drafted().map(n => +n.split(".")[0]))];
    let text = fs.readFileSync(index, "utf8");
    for (const n of stages) if (!text.includes(`built/stage-${n}.mjs`)) text = text.replace(`import { PICTURES }`, `import * as b${n} from "./built/stage-${n}.mjs";\nimport { PICTURES }`).replace(/(const STAGE_PARTS=\[.*)\];/, `$1,[b${n}]];`);
    fs.writeFileSync(index, text);
    r = await run(["validate-curriculum.mjs", "--design"], { TRIAL_SRC: src });
    const line = r.out.split("\n").find(l => l.startsWith("@@"));
    if (!line) late("4. The app's rules", false, r.err.split("\n").slice(0, 8).join("\n"));
    else {
      // Which Level a problem belongs to: by its step, or by the sentence it names.
      const levelOf = new Map(drafted().flatMap(no => readLesson(no).map(s => [s.id, no])));
      const all = JSON.parse(line.slice(2)).map(p => { const id = String(p.lessonId).split(" ").at(-1); return { ...p, id, level: levelOf.get(id) || "app" }; });
      const mine = only ? all.filter(p => mineToo(p.level)) : all;
      late("4. The app's rules", !mine.length, mine.map(p => `${p.level} ${p.rule} ${p.id}: ${p.msg}`).join("\n"));
      const has = new Set([...fs.readFileSync(path.join(src, "shared/endings.mjs"), "utf8").matchAll(/by:"([^"]+)"/g)].map(m => m[1])), want = drafted().filter(mineToo).flatMap(no => readLesson(no).flatMap(s => s.built.map(b => b.by))).filter((x, i, a) => a.indexOf(x) === i && !has.has(x));
      notes = (want.length ? `NOTE endings the app can't ask about yet, to add to src/shared/endings.mjs when building: ${want.join(", ")}` : "OK   every ending can be asked about");
    }
  }
  await quick;
  const sum = kind => { const bad = results.filter((x, i) => jobs[i][0] === "check-lessons.mjs" && jobs[i].includes("pace") === kind && !x.ok); return { ok: !bad.length, out: bad.map(x => x.out).join("\n"), err: bad.map(x => x.err).join("\n") }; };
  part("1. The plan", results[0].ok, results[0].err);
  r = sum(false); part("2. Draft rules", r.ok, r.err);
  r = sum(true); part("3. Returning words", r.ok, only ? r.out : r.err);
  part(...last);
  console.log(notes);
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
const map = readMap(), left = map.filter(l => l.stage > 2 && !drafted().includes(l.no)).map(l => l.no);
console.log(failed ? `\nNot ready: ${failed} of 4 parts failed${only ? ` for ${only}` : ""}` : `\nDesign OK${only ? ` for ${only}` : ""}`);
if (!only && left.length) console.log(`Not written yet, so only the plan is checked: ${left[0]} to ${left.at(-1)}`);
process.exit(failed ? 1 : 0);
