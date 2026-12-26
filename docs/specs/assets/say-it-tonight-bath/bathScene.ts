// BATH SCENE · look sample for the "Say it tonight" lesson (docs/specs/say-it-tonight-bath.md).
// Five states of one picture, one per 30 frames: 0 refuse, 30 curious, 60 eyes, 90 shampoo, 120 in.
// Drawn with anidoodle (github.com/alexgreensh/anidoodle, Apache-2.0) in its mid-century gouache
// medium: opaque flats with ragged edges, dry brush over them, a loose ink line off register.
// The edge/dry-brush helpers below are adapted (modified) from that project's midCentury.ts,
// Copyright 2026 Alex Greenshpun, http://www.apache.org/licenses/LICENSE-2.0.
import { displace, fractal, Gfx, rng, type Ctx, type Env, type Medium, type P } from "./core";
import type { Film } from "./film";
import { clamp, mix, smooth } from "./gallery";

const W = 1080, H = 1000;
export const PAL = { board: "#f6e8c6", tile: "#7dbdb0", tileD: "#5da396", floor: "#e6b765", floorD: "#cf9a47", white: "#fbf3e0", shade: "#dccdaa", tomato: "#d2462a", red: "#b93a22", teal: "#244e4a", mustard: "#e9ae34", dark: "#2b2724", skin: "#eab28c", skinD: "#d6946c", hairA: "#5a3423", hairC: "#3a251b", blush: "#e78578", pink: "#eeb3a4", night: "#27506b", moon: "#fbe9b4", leaf: "#5b8c4a", jumper: "#2f5f80", ink: "#1d1a17" };
const BRUSH: Medium = { nib: 1.15, taper: 1, pressure: 0.85, retrace: false, wobble: 1.4, rough: 0.35 };
const REG: P = [4, -3];

const sm = (a: P[], closed = true, per = 7) => smooth(a, closed, per);
const ell = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 26): P[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)] as P; });
const area = (s: P[]) => Math.abs(s.reduce((a, p, i) => { const q = s[(i + 1) % s.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const dens = (s: P[]): P[] => s.flatMap((a, i) => { const b = s[(i + 1) % s.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n] as P); });
// a limb: a tapered band along a smoothed centreline, round at both ends
const limb = (c: P[], r: number[]): P[] => {
  const s = sm(c, false, 12), n = s.length, A: P[] = [], B: P[] = [];
  s.forEach((p, i) => { const t = (i / (n - 1)) * (r.length - 1), k = Math.min(r.length - 2, Math.floor(t)), rr = r[k] + (r[k + 1] - r[k]) * (t - k), q = s[Math.min(n - 1, i + 1)], o = s[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; A.push([p[0] - (dy / l) * rr, p[1] + (dx / l) * rr]); B.push([p[0] + (dy / l) * rr, p[1] - (dx / l) * rr]); });
  return [...A, ...B.reverse()];
};

export type State = "refuse" | "curious" | "eyes" | "shampoo" | "in";
export const STATES: State[] = ["refuse", "curious", "eyes", "shampoo", "in"];
const paint = (ctx: Ctx, env: Env, st: State) => {
  const after = st === "shampoo" || st === "in";
  const g = new Gfx(ctx, env, 0, BRUSH), C = PAL; let seed = 1;
  ctx.setTransform(env.scale, 0, 0, env.scale, 0, 0);
  const S = (pts: P[], col: string) => { const a = Math.sqrt(area(pts)), e = displace(dens(pts), clamp(a * 0.011, 0.3, 2.6), 0.11, 2, 40 + seed++); ctx.fillStyle = col; ctx.beginPath(); e.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  const L = (pts: P[], w = 2.4, col = C.ink) => { const sd = 300 + seed++; g.push(REG[0], REG[1], 1); g.group("plain", () => g.pen(pts, { w, color: col, seed: sd, wobble: 0.9, opacity: 0.92, progress: 1 })); g.pop(); };
  const D = (a: P, b: P, w: number, col: string) => { // dry brush, broken where the bristles skip the board
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, nb = Math.max(5, Math.round(w / 2.4)), st = Math.max(6, Math.round(l / 3)), sd = 700 + seed++, r = rng(sd);
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.lineCap = "round"; ctx.globalAlpha = 0.8; ctx.beginPath();
    for (let k = 0; k < nb; k++) { const v = (k / (nb - 1) - 0.5) * w + (r() - 0.5) * 1.2, de = 0.24 + r() * 0.16; let on = false; for (let j = 0; j <= st; j++) { const t = j / st, x = a[0] + dx * t + nx * v, y = a[1] + dy * t + ny * v; if (fractal(sd + k, t * l * 0.35, k * 3.1, 1, 1, 2) < de + t * 0.35) { on = false; continue; } if (!on) { ctx.moveTo(x, y); on = true; } else ctx.lineTo(x, y); } }
    ctx.stroke(); ctx.globalAlpha = 1;
  };
  const rect = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

  // ── the room ───────────────────────────────────────────────────────────
  ctx.fillStyle = C.board; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) D([60 + i * 150, 60 + (i % 3) * 110], [220 + i * 150, 54 + (i % 3) * 110], 30, mix(C.board, "#ffffff", 0.6));
  S(rect(-10, 420, W + 20, 320), C.tile);
  for (let i = 0; i < 12; i++) S(rect(8 + ((i * 367) % 1040), 452 + ((i * 3) % 4) * 72, 66, 62), i % 2 ? mix(C.tile, C.white, 0.28) : C.tileD);
  for (let y = 448; y < 740; y += 72) L([[-10, y], [W + 10, y + 1]], 1.1, mix(C.tile, C.white, 0.65));
  for (let x = 4; x < W; x += 74) L([[x, 446], [x + 1, 738]], 1.1, mix(C.tile, C.white, 0.65));
  S(rect(-10, 412, W + 20, 22), C.white); L([[-10, 434], [W + 10, 434]], 1.8);
  S(rect(-10, 738, W + 20, 280), C.floor);
  for (let i = 0; i < 9; i++) D([(i * 251) % 900, 770 + i * 25], [((i * 251) % 900) + 220, 768 + i * 25], 18, C.floorD);
  L([[-10, 740], [W + 10, 739]], 2);
  // window: it is already evening
  S(rect(70, 70, 236, 262), C.white); S(rect(88, 88, 200, 226), C.night);
  D([92, 270], [284, 262], 60, mix(C.night, C.pink, 0.4)); S(ell(236, 142, 27, 27), C.moon); S(ell(247, 136, 22, 23), C.night);
  [[120, 130], [160, 178], [124, 214], [208, 218]].forEach(([x, y]) => S(ell(x, y, 3.4, 3.4, 0, 8), C.moon));
  S(rect(183, 88, 9, 226), C.white); S(rect(88, 196, 200, 9), C.white);
  L([[70, 332], [70, 70], [306, 70], [306, 332]], 2); L([[56, 336], [322, 334]], 3.2);
  S(sm([[54, 52], [128, 54], [116, 130], [84, 210], [60, 262], [48, 160]]), C.tomato); S(sm([[322, 52], [250, 54], [262, 130], [294, 210], [318, 262], [330, 160]]), C.tomato);
  [[74, 62, 72, 220], [96, 62, 88, 170], [302, 62, 304, 220], [280, 62, 288, 170]].forEach(([a, b, c, d]) => L([[a, b], [c, d]], 1.4)); L([[36, 50], [342, 48]], 4);
  // shelf
  S(rect(884, 268, 178, 16), C.hairA); L([[884, 285], [1062, 284]], 2);
  if (st !== "shampoo") { S(sm([[912, 266], [906, 226], [910, 196], [926, 184], [946, 184], [960, 196], [964, 226], [958, 266]]), C.leaf); S(rect(925, 164, 20, 22), C.white); S(rect(914, 214, 42, 28), C.white); L([[912, 266], [906, 226], [910, 196], [926, 184]], 1.8); L([[919, 163], [952, 161], [960, 170]], 3); }
  S(rect(986, 244, 58, 24), C.pink); S(rect(994, 222, 46, 22), C.mustard); L([[986, 244], [1044, 243], [1044, 266]], 1.6); L([[994, 243], [994, 222], [1040, 221]], 1.6);
  // towel on its hook
  S(sm([[392, 318], [420, 316], [442, 350], [450, 440], [446, 556], [410, 562], [368, 556], [362, 440], [370, 350]]), C.white);
  [390, 424, 520].forEach((y) => S([[366, y], [448, y - 2], [448, y + 13], [366, y + 15]], C.tomato));
  L([[370, 350], [362, 440], [368, 556], [410, 562], [446, 556]], 2); L([[404, 330], [400, 450], [404, 550]], 1.4); S(ell(406, 312, 9, 9, 0, 12), C.dark);
  // mat
  S(sm([[70, 878], [120, 850], [360, 848], [420, 872], [400, 922], [330, 940], [130, 940], [66, 914]]), C.teal); S(sm([[108, 882], [150, 868], [340, 866], [380, 882], [360, 910], [310, 920], [150, 920], [106, 906]]), mix(C.teal, C.tile, 0.55));
  L([[70, 878], [120, 850], [360, 848], [420, 872]], 1.8);

  // ── the parent, kneeling behind the tub ────────────────────────────────
  const px = 785;
  S(sm([[px - 96, 474], [px - 62, 440], [px - 20, 428], [px + 30, 428], [px + 76, 444], [px + 104, 480], [px + 112, 620], [px - 104, 620]]), C.jumper);
  D([px + 40, 500], [px + 52, 600], 30, mix(C.jumper, "#ffffff", 0.22));
  S([[px - 26, 388], [px + 26, 388], [px + 30, 434], [px, 448], [px - 30, 434]], C.skinD);
  S(sm([[px - 34, 430], [px, 446], [px + 34, 430], [px + 40, 442], [px, 462], [px - 40, 442]]), C.white);
  L([[px - 96, 474], [px - 62, 440], [px - 34, 431]], 2.2); L([[px + 34, 431], [px + 76, 444], [px + 104, 480], [px + 112, 590]], 2.2);
  // head, turned to the child on the left
  const ax = px - 8, ay = 336;
  S(sm([[ax + 6, ay - 86], [ax + 52, ay - 74], [ax + 76, ay - 30], [ax + 76, ay + 22], [ax + 58, ay + 52], [ax + 20, ay + 40], [ax - 20, ay - 40], [ax - 40, ay - 60], [ax - 20, ay - 80]]), C.hairA);
  S(sm([[ax - 54, ay - 22], [ax - 44, ay - 54], [ax - 6, ay - 68], [ax + 34, ay - 54], [ax + 50, ay - 12], [ax + 44, ay + 30], [ax + 14, ay + 62], [ax - 16, ay + 66], [ax - 42, ay + 48], [ax - 52, ay + 16]]), C.skin);
  S(sm([[ax - 56, ay - 28], [ax - 50, ay - 66], [ax - 14, ay - 92], [ax + 36, ay - 86], [ax + 68, ay - 50], [ax + 62, ay - 6], [ax + 48, ay + 8], [ax + 42, ay - 24], [ax + 12, ay - 46], [ax - 22, ay - 42]]), C.hairA);
  S(ell(ax + 50, ay + 8, 10, 15, 0.15), C.skin); L([[ax + 46, ay - 4], [ax + 58, ay - 2], [ax + 58, ay + 14], [ax + 48, ay + 22]], 1.7);
  S(ell(ax - 30, ay - 4, 4, 5.4), C.dark); S(ell(ax + 6, ay - 4, 4, 5.4), C.dark); S(ell(ax - 36, ay + 24, 9, 6.5), C.blush); S(ell(ax + 20, ay + 24, 11, 7), C.blush);
  L([[ax - 38, ay - 21], [ax - 29, ay - 26], [ax - 20, ay - 22]], 2.4, C.hairA); L([[ax - 2, ay - 23], [ax + 8, ay - 27], [ax + 17, ay - 21]], 2.4, C.hairA);
  L([[ax - 14, ay - 4], [ax - 22, ay + 14], [ax - 12, ay + 17]], 1.9);
  S(sm([[ax - 32, ay + 30], [ax - 12, ay + 35], [ax + 8, ay + 29], [ax, ay + 45], [ax - 14, ay + 50], [ax - 26, ay + 44]]), C.red); S(sm([[ax - 29, ay + 31], [ax - 12, ay + 36], [ax + 5, ay + 30], [ax - 11, ay + 40]]), C.white); L([[ax - 35, ay + 28], [ax - 12, ay + 35], [ax + 11, ay + 27]], 1.8);
  L([[ax - 54, ay - 18], [ax - 52, ay + 16], [ax - 42, ay + 48], [ax - 16, ay + 66], [ax + 14, ay + 62], [ax + 44, ay + 30]], 2); L([[ax - 50, ay - 66], [ax - 14, ay - 92], [ax + 36, ay - 86], [ax + 68, ay - 50], [ax + 77, ay + 10], [ax + 58, ay + 52]], 2); L([[ax - 8, ay - 84], [ax + 26, ay - 66], [ax + 44, ay - 36]], 1.3);

  // ── bubbles and the duck; the child when in ────────────────────────────
  const bub = (x: number, y: number, r: number) => { S(ell(x, y, r, r * 0.96), C.white); S(ell(x + r * 0.22, y + r * 0.3, r * 0.62, r * 0.5), "#eadfca"); S(ell(x - r * 0.1, y - r * 0.02, r * 0.72, r * 0.68), C.white); L(sm([[x - r * 0.9, y + r * 0.2], [x - r * 0.72, y - r * 0.66], [x, y - r], [x + r * 0.74, y - r * 0.62]], false), 1.5); };
  const foam = (xs: [number, number, number][]) => xs.forEach(([x, y, r]) => bub(x, y, r));
  const duck = (x: number, y: number) => {
    S(sm([[x - 56, y - 8], [x - 30, y - 18], [x + 8, y - 20], [x + 26, y - 30], [x + 48, y - 14], [x + 50, y + 14], [x + 26, y + 32], [x - 22, y + 32], [x - 46, y + 16], [x - 66, y - 24]]), C.mustard);
    S(ell(x + 28, y - 44, 26, 25), C.mustard); S(sm([[x + 48, y - 50], [x + 74, y - 46], [x + 70, y - 36], [x + 50, y - 34]]), C.tomato); S(ell(x + 36, y - 50, 3.6, 4.4), C.dark); S(sm([[x - 28, y - 4], [x + 4, y - 8], [x + 14, y + 6], [x - 6, y + 18], [x - 26, y + 12]]), mix(C.mustard, C.tomato, 0.28));
    L([[x - 66, y - 24], [x - 46, y + 16], [x - 22, y + 32]], 2); L([[x - 66, y - 24], [x - 30, y - 18], [x + 4, y - 22], [x + 2, y - 46], [x + 14, y - 66], [x + 36, y - 69], [x + 52, y - 56]], 2); L([[x + 50, y - 41], [x + 70, y - 42]], 1.3); L([[x - 26, y + 12], [x - 6, y + 18], [x + 14, y + 6]], 1.5);
  };
  // the child's head, from the front; mood changes only the features, never the head
  const kid = (x: number, y: number, mood: "cross" | "happy" | "oh" | "hidden") => {
    S(ell(x - 57, y + 8, 11, 14), C.skin); S(ell(x + 57, y + 8, 11, 14), C.skin); L([[x - 60, y - 4], [x - 69, y + 8], [x - 60, y + 21]], 1.7); L([[x + 60, y - 4], [x + 69, y + 8], [x + 60, y + 21]], 1.7);
    S(sm([[x - 56, y - 16], [x - 40, y - 54], [x, y - 64], [x + 40, y - 54], [x + 56, y - 16], [x + 54, y + 22], [x + 30, y + 52], [x, y + 60], [x - 30, y + 52], [x - 54, y + 22]]), C.skin);
    S(sm([[x - 62, y - 2], [x - 62, y - 42], [x - 38, y - 72], [x - 8, y - 80], [x - 2, y - 98], [x + 14, y - 82], [x + 42, y - 70], [x + 62, y - 40], [x + 61, y - 2], [x + 48, y - 26], [x + 22, y - 40], [x + 6, y - 28], [x - 14, y - 42], [x - 34, y - 28], [x - 50, y - 24]]), C.hairC);
    L([[x - 62, y - 2], [x - 62, y - 42], [x - 38, y - 72], [x - 8, y - 80], [x - 2, y - 98], [x + 14, y - 82], [x + 42, y - 70], [x + 62, y - 40], [x + 61, y - 2]], 1.9); L([[x - 54, y + 22], [x - 30, y + 52], [x, y + 60], [x + 30, y + 52], [x + 54, y + 22]], 2);
    S(ell(x - 34, y + 22, 12, 8), C.blush); S(ell(x + 34, y + 22, 12, 8), C.blush); L([[x - 5, y + 13], [x + 1, y + 17], [x + 6, y + 13]], 1.8);
    if (mood === "happy") { L(sm([[x - 32, y + 5], [x - 22, y - 6], [x - 12, y + 5]], false), 3); L(sm([[x + 12, y + 5], [x + 22, y - 6], [x + 32, y + 5]], false), 3); S(sm([[x - 20, y + 25], [x, y + 29], [x + 20, y + 25], [x + 12, y + 43], [x, y + 48], [x - 12, y + 43]]), C.red); S(sm([[x - 17, y + 26], [x, y + 30], [x + 17, y + 26], [x, y + 35]]), C.white); L([[x - 23, y + 24], [x, y + 29], [x + 23, y + 24]], 1.8); }
    else if (mood === "oh") { S(ell(x - 20, y + 1, 5, 6.4), C.dark); S(ell(x + 23, y + 1, 5, 6.4), C.dark); L(sm([[x - 33, y - 16], [x - 21, y - 23], [x - 9, y - 17]], false), 3, C.hairC); L(sm([[x + 11, y - 17], [x + 23, y - 23], [x + 34, y - 16]], false), 3, C.hairC); S(ell(x + 1, y + 37, 8, 9), C.red); L(ell(x + 1, y + 37, 8, 9, 0, 14).concat([[x + 9, y + 37]]), 1.8); }
    else if (mood === "hidden") L(sm([[x - 11, y + 38], [x, y + 41], [x + 12, y + 37]], false), 3);
    else { S(ell(x - 24, y + 1, 4.6, 5.6), C.dark); S(ell(x + 16, y + 1, 4.6, 5.6), C.dark); L([[x - 38, y - 19], [x - 24, y - 14], [x - 12, y - 7]], 3.4, C.hairC); L([[x + 4, y - 7], [x + 16, y - 14], [x + 31, y - 19]], 3.4, C.hairC); L(sm([[x - 16, y + 41], [x - 2, y + 32], [x + 13, y + 40]], false), 3); }
  };

  foam([[508, 578, 26], [546, 566, 30], [700, 568, 30], [744, 560, 30], [796, 574, 28], [838, 566, 30], [884, 572, 28], [926, 576, 26], [962, 584, 20]]);
  if (after) {
    const kx = 574;
    S(limb([[kx - 50, 592], [kx - 104, 548], [kx - 112, 482]], [17, 14, 11]), C.skin); L([[kx - 66, 584], [kx - 120, 545], [kx - 125, 486]], 1.9);
    S(sm([[kx - 122, 486], [kx - 130, 462], [kx - 120, 446], [kx - 104, 446], [kx - 96, 462], [kx - 101, 486]]), C.skin); [[-124, 452, -134, 432], [-115, 446, -118, 424], [-105, 447, -101, 427]].forEach(([a, b, c, d]) => S(limb([[kx + a, b], [kx + c, d]], [5.4, 4.6]), C.skin)); S(limb([[kx - 99, 466], [kx - 84, 454]], [5.4, 4.6]), C.skin); L([[kx - 130, 462], [kx - 138, 432], [kx - 131, 428], [kx - 123, 446], [kx - 121, 422], [kx - 114, 423], [kx - 112, 445], [kx - 104, 425], [kx - 97, 429], [kx - 100, 450], [kx - 84, 450]], 1.6);
    kid(kx, 484, st === "in" ? "happy" : "oh");
    if (st === "in") foam([[kx - 30, 414, 22], [kx + 24, 410, 24], [kx - 4, 394, 26], [kx + 6, 370, 15]]);
    foam([[kx - 74, 580, 28], [kx - 30, 574, 32], [kx + 18, 578, 30], [kx + 60, 574, 32]]);
    [[500, 360, 24], [474, 268, 17], [560, 292, 14], [640, 214, 20]].forEach(([x, y, r]) => { L(ell(x, y, r, r, 0, 16).concat([[x + r, y]]), 1.7, C.teal); L([[x - r * 0.5, y - r * 0.2], [x - r * 0.2, y - r * 0.55]], 1.6, C.white); });
    duck(786, 558);
  } else { foam([[590, 572, 30], [634, 578, 28], [668, 572, 24]]); duck(540, 550); }
  foam([[522, 590, 20], [566, 594, 22], [692, 594, 22], [776, 594, 22], [822, 594, 20], [866, 594, 22], [946, 596, 18]]);

  // the parent's arms, in front of the foam
  if (st === "shampoo") {
    // bottle tipped over the child's head, a hand round it
    S(limb([[px - 70, 480], [px - 128, 462], [px - 132, 372]], [27, 23, 18]), C.jumper); L([[px - 84, 504], [px - 146, 484], [px - 154, 380]], 2); L([[px - 88, 456], [px - 108, 440], [px - 113, 376]], 2);
    S(limb([[px - 132, 372], [px - 138, 344]], [13, 12]), C.skin);
    const bx = px - 158, by = 312, B = (x: number, y: number): P => { const a = -2.0; return [bx + x * Math.cos(a) - y * Math.sin(a), by + x * Math.sin(a) + y * Math.cos(a)]; };
    S(sm([B(-26, 44), B(-28, 0), B(-24, -34), B(-10, -46), B(10, -46), B(24, -34), B(28, 0), B(26, 44)]), C.leaf); S([B(-9, -44), B(9, -44), B(9, -62), B(-9, -62)], C.white); S([B(-19, -14), B(19, -14), B(19, 18), B(-19, 18)], C.white);
    L([B(-26, 44), B(-28, 0), B(-24, -34), B(-10, -46)], 2); L([B(10, -46), B(24, -34), B(28, 0), B(26, 44), B(-26, 44)], 2); L([B(-9, -46), B(-9, -62), B(9, -62), B(9, -46)], 1.7);
    S(sm([[px - 158, 350], [px - 160, 328], [px - 142, 316], [px - 120, 322], [px - 116, 342], [px - 130, 356]]), C.skin); [[-160, 330, -178, 322], [-157, 339, -178, 334], [-153, 348, -173, 346]].forEach(([a, b, c, d]) => { S(limb([[px + a + 8, b], [px + c, d]], [6, 5.4]), C.skin); L([[px + a + 6, b + 6], [px + c - 3, d + 5]], 1.4); }); L([[px - 142, 316], [px - 120, 322], [px - 116, 342], [px - 130, 356]], 1.7);
    const d = B(0, -66); S(sm([[d[0], d[1]], [d[0] + 7, d[1] + 18], [d[0], d[1] + 28], [d[0] - 7, d[1] + 18]]), C.white); L([[d[0] - 8, d[1] + 17], [d[0] - 1, d[1] + 29], [d[0] + 8, d[1] + 17], [d[0], d[1] + 1]], 1.6);
  }
  else if (after) { S(limb([[px - 72, 478], [px - 96, 512], [px - 88, 562]], [26, 23, 18]), C.jumper); L([[px - 92, 468], [px - 121, 512], [px - 108, 564]], 2); S(limb([[px - 88, 562], [px - 82, 590]], [14, 12]), C.skin); }
  else {
    S(limb([[px - 72, 474], [px - 142, 498], [px - 194, 452]], [27, 23, 18]), C.jumper); L([[px - 80, 502], [px - 142, 522], [px - 208, 466]], 2); L([[px - 92, 452], [px - 142, 474], [px - 184, 438]], 2);
    S(limb([[px - 194, 452], [px - 214, 432]], [13, 12]), C.skin); const hx = px - 226, hy = 414; S(sm([[hx + 16, hy + 20], [hx - 6, hy + 14], [hx - 18, hy - 2], [hx - 10, hy - 16], [hx + 8, hy - 16], [hx + 24, hy + 2]]), C.skin);
    [[-14, -8, -40, -8, -36, -26], [-9, -14, -30, -26, -22, -40], [0, -17, -12, -38, 0, -48], [9, -14, 6, -34, 17, -42]].forEach(([a, b, c, d, e, f]) => { S(limb([[hx + a, hy + b], [hx + c, hy + d], [hx + e, hy + f]], [6, 5.6, 4.6]), C.skin); L([[hx + a - 3, hy + b + 5], [hx + c - 5, hy + d + 3], [hx + e - 4, hy + f - 3]], 1.4); }); S(limb([[hx + 18, hy + 2], [hx + 32, hy - 14]], [6, 5]), C.skin); L([[hx + 16, hy + 20], [hx - 6, hy + 14], [hx - 18, hy + 2]], 1.6);
  }
  // ── the tub in front ───────────────────────────────────────────────────
  [[572, 832], [884, 832]].forEach(([x, y]) => { S(sm([[x - 26, y - 6], [x + 30, y - 6], [x + 26, y + 20], [x + 34, y + 44], [x + 24, y + 54], [x - 20, y + 54], [x - 30, y + 44], [x - 18, y + 22]]), C.mustard); L([[x - 24, y + 4], [x - 18, y + 22], [x - 30, y + 44], [x - 20, y + 54], [x + 24, y + 54], [x + 34, y + 44]], 1.9); });
  S(sm([[470, 884], [560, 872], [900, 872], [1010, 884], [960, 902], [700, 908], [520, 902]]), mix(C.floorD, C.dark, 0.25));
  [[572, 832], [884, 832]].forEach(([x, y]) => S(sm([[x - 18, y + 22], [x + 26, y + 20], [x + 34, y + 44], [x + 24, y + 54], [x - 20, y + 54], [x - 30, y + 44]]), C.mustard));
  const tub: P[] = sm([[474, 612], [484, 700], [512, 778], [556, 826], [620, 846], [840, 846], [908, 826], [956, 778], [982, 700], [994, 612]], false);
  S(tub, C.white); S([...sm([[994, 612], [982, 700], [956, 778], [908, 826], [840, 846], [740, 846]], false), ...sm([[740, 846], [850, 812], [910, 740], [934, 612]], false)], C.shade);
  const rim: P[] = [...Array.from({ length: 13 }, (_, i): P => { const a = Math.PI / 2 + (i / 12) * Math.PI; return [466 + Math.cos(a) * 18, 608 + Math.sin(a) * 18]; }), ...Array.from({ length: 13 }, (_, i): P => { const a = -Math.PI / 2 + (i / 12) * Math.PI; return [1002 + Math.cos(a) * 18, 608 + Math.sin(a) * 18]; })];
  D([520, 660], [560, 790], 40, "#ffffff"); D([700, 832], [880, 806], 26, mix(C.shade, C.dark, 0.18));
  S(rim, C.white); D([520, 618], [980, 618], 9, C.shade);
  L([[474, 628], [484, 700], [512, 778], [556, 826], [620, 846], [840, 846], [908, 826], [956, 778], [982, 700], [992, 628]], 2.4); L(rim.slice(0, 13), 2.1); L(rim.slice(13), 2.1); L([[466, 590], [734, 589], [1002, 590]], 2.1); L([[466, 626], [734, 627], [1002, 626]], 2.1);
  // the far hand resting on the rim
  S(limb([[px + 84, 484], [px + 128, 542], [px + 108, 584]], [27, 24, 18]), mix(C.jumper, C.dark, 0.18)); L([[px + 104, 470], [px + 154, 540], [px + 126, 590]], 2); S(sm([[px + 90, 584], [px + 124, 582], [px + 130, 604], [px + 112, 616], [px + 90, 612], [px + 82, 598]]), C.skin); [96, 106, 117].forEach((d) => L([[px + d, 600], [px + d - 1, 613]], 1.4)); L([[px + 82, 598], [px + 90, 612], [px + 112, 616], [px + 130, 604]], 1.6);
  if (st === "in") { S(sm([[px - 100, 584], [px - 70, 582], [px - 62, 600], [px - 72, 614], [px - 94, 614], [px - 104, 600]]), C.skin); [-92, -83, -74].forEach((d) => L([[px + d, 599], [px + d, 612]], 1.4)); L([[px - 104, 600], [px - 94, 614], [px - 72, 614], [px - 62, 600]], 1.6); }
  // tap
  S(limb([[1010, 612], [1012, 520], [990, 492], [962, 506]], [10, 9, 9, 9]), C.mustard); S(limb([[1000, 494], [1002, 472]], [5, 5]), C.mustard); S(limb([[982, 470], [1022, 467]], [6.5, 6.5]), C.tomato); L([[1021, 600], [1023, 516], [994, 482], [956, 498]], 1.8); L([[978, 463], [1026, 460]], 1.5);

  // ── the child on the mat, or the clothes left behind ───────────────────
  if (!after) {
    const x = st === "curious" ? 384 : 236, m = x - 236;
    S(sm([[150 + m, 902], [220 + m, 890], [330 + m, 896], [352 + m, 908], [260 + m, 916], [170 + m, 914]]), mix(C.teal, C.dark, 0.35));
    [-1, 1].forEach((s) => { S(limb([[x + s * 28, 790], [x + s * 31, 846], [x + s * 31, 884]], [21, 17, 13]), C.skin); S(sm([[x + s * 31 - 15, 874], [x + s * 31 + 14, 874], [x + s * 31 + 18 + s * 6, 896], [x + s * 31 + s * 4, 904], [x + s * 31 - 18 + s * 6, 896]]), C.skin); L([[x + s * 31 - 16, 830], [x + s * 31 - 15, 874], [x + s * 31 - 18 + s * 6, 896], [x + s * 31 + s * 4, 904], [x + s * 31 + 18 + s * 6, 896], [x + s * 31 + 14, 874], [x + s * 31 + 17, 830]], 1.9); [-6, 1, 8].forEach((d) => L([[x + s * 31 + d + s * 5, 893], [x + s * 31 + d + s * 5, 901]], 1.2)); });
    S(sm([[x - 58, 730], [x + 58, 730], [x + 62, 800], [x + 56, 822], [x + 8, 820], [x, 792], [x - 8, 820], [x - 56, 822], [x - 62, 800]]), C.teal); L([[x - 60, 760], [x - 62, 800], [x - 56, 822], [x - 8, 820], [x, 790], [x + 8, 820], [x + 56, 822], [x + 62, 800], [x + 60, 760]], 2);
    S([[x - 16, 560], [x + 16, 560], [x + 18, 606], [x - 18, 606]], C.skinD);
    const tee: P[] = sm([[x - 24, 592], [x, 602], [x + 24, 592], [x + 58, 606], [x + 72, 650], [x + 62, 700], [x + 64, 752], [x, 760], [x - 64, 752], [x - 62, 700], [x - 72, 650], [x - 58, 606]]);
    S(tee, C.white); ctx.save(); ctx.beginPath(); tee.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.clip(); [622, 654, 686, 718, 748].forEach((y) => S([[x - 90, y], [x, y + 5], [x + 90, y], [x + 90, y + 14], [x, y + 19], [x - 90, y + 14]], C.tomato)); ctx.restore();
    L([[x - 24, 592], [x - 58, 606], [x - 72, 650], [x - 62, 700], [x - 64, 752], [x, 760], [x + 64, 752], [x + 62, 700], [x + 72, 650], [x + 58, 606], [x + 24, 592]], 2.1); L([[x - 24, 592], [x, 602], [x + 24, 592]], 1.8);
    if (st === "refuse") {
    // arms folded tight: one forearm over the other, a hand tucked, a hand on the sleeve
    S(limb([[x + 62, 630], [x + 76, 680], [x + 20, 692], [x - 34, 676]], [17, 15, 13, 11]), C.skin); L([[x + 77, 640], [x + 90, 684], [x + 24, 706], [x - 20, 694]], 1.9);
    S(limb([[x - 62, 630], [x - 78, 684], [x - 20, 704], [x + 40, 678]], [17, 15, 13, 11]), C.skin); L([[x - 78, 640], [x - 92, 688], [x - 22, 718], [x + 42, 692]], 1.9); L([[x - 58, 678], [x - 20, 690], [x + 34, 666]], 1.9);
    S(sm([[x + 34, 668], [x + 52, 658], [x + 66, 664], [x + 66, 680], [x + 50, 690], [x + 38, 688]]), C.skin); [664, 672, 680].forEach((y) => L([[x + 54, y], [x + 67, y + 1]], 1.3)); L([[x + 34, 668], [x + 52, 658], [x + 66, 664]], 1.6);
    } else if (st === "curious") { // both hands on the rim, up on the edge of it
      S(limb([[x + 58, 630], [x + 74, 652], [x + 98, 606]], [17, 14, 11]), C.skin); L([[x + 46, 652], [x + 74, 672], [x + 110, 616]], 1.9);
      S(limb([[x - 60, 632], [x - 38, 690], [x + 26, 668], [x + 62, 612]], [17, 15, 13, 11]), C.skin); L([[x - 76, 640], [x - 48, 704], [x + 30, 684], [x + 73, 622]], 1.9); L([[x - 42, 660], [x - 28, 674], [x + 16, 656], [x + 50, 606]], 1.9);
      [[x + 66, 596], [x + 104, 592]].forEach(([a, b]) => { S(sm([[a - 14, b + 14], [a - 13, b - 6], [a, b - 13], [a + 14, b - 7], [a + 15, b + 14], [a, b + 20]]), C.skin); L([[a - 13, b - 6], [a, b - 13], [a + 14, b - 7], [a + 15, b + 14]], 1.6); [-6, 1, 8].forEach((d) => L([[a + d, b + 3], [a + d, b + 16]], 1.3)); });
    }
    S(sm([[x - 72, 618], [x - 46, 606], [x - 40, 650], [x - 82, 660]]), C.white); S([[x - 76, 640], [x - 42, 632], [x - 41, 644], [x - 80, 654]], C.tomato); S(sm([[x + 72, 618], [x + 46, 606], [x + 40, 650], [x + 82, 660]]), C.white); S([[x + 76, 640], [x + 42, 632], [x + 41, 644], [x + 80, 654]], C.tomato); L([[x - 58, 606], [x - 72, 620], [x - 82, 660], [x - 42, 650]], 1.8); L([[x + 58, 606], [x + 72, 620], [x + 82, 660], [x + 42, 650]], 1.8);
    kid(x, 520, st === "refuse" ? "cross" : st === "eyes" ? "hidden" : "oh");
    if (st === "refuse") { L([[x + 92, 462], [x + 112, 448]], 3); L([[x + 98, 484], [x + 122, 482]], 3); L([[x + 80, 444], [x + 88, 424]], 3); }
    if (st === "eyes") [-1, 1].forEach((k) => { // elbows out, a flat hand over each eye
      S(limb([[x + k * 62, 636], [x + k * 104, 610], [x + k * 62, 546]], [17, 15, 12]), C.skin); L([[x + k * 60, 658], [x + k * 122, 614], [x + k * 73, 540]], 1.9); L([[x + k * 76, 618], [x + k * 88, 604], [x + k * 52, 558]], 1.9);
      S(sm([[x + k * 66, 552], [x + k * 44, 552], [x + k * 14, 534], [x + k * 8, 520], [x + k * 14, 506], [x + k * 42, 500], [x + k * 62, 512], [x + k * 70, 532]]), C.skin); L([[x + k * 44, 552], [x + k * 14, 534], [x + k * 8, 520], [x + k * 14, 506], [x + k * 42, 500], [x + k * 62, 512]], 1.8); [513, 521, 529].forEach((y) => L([[x + k * 10, y], [x + k * 34, y + 4]], 1.3));
    });
  } else {
    S(sm([[172, 884], [214, 858], [286, 862], [330, 884], [306, 908], [204, 910]]), C.white); S(sm([[184, 886], [230, 872], [312, 886], [306, 896], [230, 884], [190, 898]]), C.tomato); S(sm([[246, 866], [312, 852], [352, 874], [336, 896], [276, 892]]), C.teal); L([[172, 884], [214, 858], [250, 861]], 1.9); L([[204, 910], [306, 908], [330, 890]], 1.9); L([[250, 864], [312, 852], [352, 874], [336, 896]], 1.9);
    [[430, 900], [462, 914], [408, 926]].forEach(([a, b]) => S(ell(a, b, 9, 5), mix(C.tile, C.white, 0.4)));
  }
  g.paper("coldpress", 0.14);
};

export const drawBathScene = (ctx: Ctx, f: number, env: Env) => paint(ctx, env, STATES[Math.min(4, Math.floor(f / 30))]);
export const bathScene: Film = {
  meta: { title: "Bath time · five moments", W, H, fps: 30, bpm: 60, durationFrames: 150 },
  assets: { images: {} },
  shots: STATES.map((id, i) => ({ id, start: i * 30, end: (i + 1) * 30, draw: (c: Ctx, _l: number, e: Env) => paint(c, e, id) })),
};
