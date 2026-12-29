// Writes the pronunciation guide (`pr`) for a Hungarian line, by the rules in the hungarian-teacher skill.
//   node scripts/pronounce.mjs "Hol a kocsi?"   the guide for one line
//   node scripts/pronounce.mjs --test           compares with every guide written by hand in src/content/
import { fileURLToPath } from "node:url";

const LETTERS = ["dzs", "cs", "dz", "gy", "ly", "ny", "sz", "ty", "zs"];
const VOWEL = /^[aáeéiíoóöőuúüű]$/;
const DEVOICED = { b: "p", d: "t", g: "k", v: "f", z: "sz", zs: "s", gy: "ty", dzs: "cs", dz: "c" };
const VOICED = Object.fromEntries(Object.entries(DEVOICED).map(([a, b]) => [b, a]));
const SOUND = { sz: "s", s: "sh", cs: "ch", zs: "zh", gy: "dy", c: "ts", j: "y", ly: "y", a: "o", dzs: "j" };
const EXCEPTIONS = { egy: "edy", egyik: "E-dyik" };
// Words in front of a verb keep their own syllable when the verb starts with a vowel: MEG-et-tem.
const PREVERB = /^(meg|el|fel)(?=e(s[izett]|tt|gy|v)|itt|isz|érk|áll|ind|al[su]|ébr|öl)/;

// "vissza" -> v i sz sz a: letters as sounds, long consonants written twice
function letters(word) {
  const out = [];
  for (let i = 0; i < word.length;) {
    const long = LETTERS.find(l => word[i] === l[0] && word.startsWith(l, i + 1));
    if (long) { out.push(long, long); i += long.length + 1; continue; }
    const two = LETTERS.find(l => word.startsWith(l, i)) || word[i];
    out.push(two); i += two.length;
  }
  return out;
}
// Neighbours change each other: csukd is said chugd, fáradt is said fárott, játszik is said jácik.
function blend(l) {
  l = [...l];
  for (let i = l.length - 2; i >= 0; i--) {
    const next = l[i + 1];
    if (DEVOICED[l[i]] && (VOICED[next] || next === "h")) l[i] = DEVOICED[l[i]];
    // The other way round only inside a syllable (csukd). Across one the word is easier to spot unchanged: PORK-bon.
    else if (VOICED[l[i]] && DEVOICED[next] && next !== "v" && !l.slice(i + 1).some(x => VOWEL.test(x))) l[i] = VOICED[l[i]];
  }
  const out = [];
  for (let i = 0; i < l.length; i++) {
    const pair = l[i] + "+" + l[i + 1];
    if (pair === "t+sz") { out.push("c"); i++; }
    else if (pair === "t+s") { out.push("cs"); i++; }
    else if (pair === "d+j") { out.push("gy"); i++; }
    else if (pair === "l+j") { out.push("j"); if (i + 2 < l.length) out.push("j"); i++; }
    else if (pair === "n+j") { out.push("ny"); if (i + 2 < l.length) out.push("ny"); i++; }
    else if (pair === "t+j") { out.push(...(VOWEL.test(l[i - 1]) ? ["ty", "ty"] : ["ty"])); i++; }
    else out.push(l[i]);
  }
  if (out.length > 2 && out.at(-1) === out.at(-2) && ["s", "sz"].includes(out.at(-1))) out.pop();
  return out;
}
function syllables(l) {
  const v = l.flatMap((x, i) => VOWEL.test(x) ? [i] : []);
  if (v.length < 2) return [l];
  const out = []; let from = 0;
  for (let k = 0; k < v.length - 1; k++) { const cut = v[k + 1] - v[k] === 1 ? v[k + 1] : v[k + 1] - 1; out.push(l.slice(from, cut)); from = cut; }
  return [...out, l.slice(from)];
}
export function pronounceWord(word) {
  const w = word.toLowerCase();
  if (EXCEPTIONS[w]) return EXCEPTIONS[w];
  const pre = w.match(PREVERB)?.[1] || w.match(/^meg(?=[fkt])/)?.[0], parts = pre ? [pre, w.slice(pre.length)] : [w];
  const s = parts.flatMap(p => syllables(blend(letters(p)))).map(x => x.map(c => SOUND[c] || c).join(""));
  return s.length === 1 ? s[0] : [s[0].toUpperCase(), ...s.slice(1)].join("-");
}
export function pronounce(hu) {
  return hu.trim().replace(/[!?.…]+$/, "").replace(/[!?.…:;]+(?=\s)/g, ",").split(/\s+/)
    .map(t => t.replace(/^([\p{L}]+)/u, pronounceWord)).join(" ");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] !== "--test") console.log(pronounce(process.argv.slice(2).join(" ")));
  else {
    const c = await import("../src/content/index.mjs");
    const lines = [...c.WORDS, ...c.SENTENCES, ...c.MOMENTS.flatMap(m => m.lines), ...c.CHATS.flatMap(x => x.lines), ...c.STORIES.flatMap(x => x.lines)];
    const seen = new Set(), off = lines.filter(l => pronounce(l.hu) !== l.pr && !seen.has(l.hu) && seen.add(l.hu));
    off.forEach(l => console.log(`${l.hu}\n   by hand ${l.pr}\n   by rule ${pronounce(l.hu)}`));
    console.log(`${lines.length - off.length} of ${lines.length} match`);
  }
}
