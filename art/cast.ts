// CAST · the parent, the child and the brush, shared by every "Say it tonight" picture.
// Draw a character ONLY through this file, so faces, arms and hands stay the same in every scene.
//
// Runs inside an anidoodle project (github.com/alexgreensh/anidoodle, Apache-2.0); see README.md.
// Mid-century gouache: opaque flats with ragged edges, dry brush, a loose ink line off register.
// The edge and dry-brush helpers are adapted (modified) from anidoodle's midCentury.ts,
// Copyright 2026 Alex Greenshpun, http://www.apache.org/licenses/LICENSE-2.0.
import { displace, fractal, Gfx, rng, type Ctx, type Env, type Medium, type P } from "./core";
import type { Film } from "./film";
import { clamp, mix, smooth } from "./gallery";

export const W = 1080, H = 1000;
export const PAL = { board: "#f6e8c6", tile: "#7dbdb0", tileD: "#5da396", floor: "#e6b765", floorD: "#cf9a47", white: "#fbf3e0", shade: "#dccdaa", tomato: "#d2462a", red: "#b93a22", teal: "#244e4a", mustard: "#e9ae34", dark: "#2b2724", skin: "#eab28c", skinD: "#d6946c", hairA: "#5a3423", hairC: "#3a251b", blush: "#e78578", pink: "#eeb3a4", night: "#27506b", moon: "#fbe9b4", leaf: "#5b8c4a", jumper: "#2f5f80", ink: "#1d1a17", trouser: "#4a4552", grey: "#b9b2a6" };
const BRUSH: Medium = { nib: 1.15, taper: 1, pressure: 0.85, retrace: false, wobble: 1.4, rough: 0.35 };
const REG: P = [4, -3];

export const sm = (a: P[], closed = true, per = 7) => smooth(a, closed, per);
export const ell = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 26): P[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)] as P; });
const area = (s: P[]) => Math.abs(s.reduce((a, p, i) => { const q = s[(i + 1) % s.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const dens = (s: P[]): P[] => s.flatMap((a, i) => { const b = s[(i + 1) % s.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n] as P); });
// a limb: a tapered band along a smoothed centreline, round at both ends
export const limb = (c: P[], r: number[]): P[] => {
  const s = sm(c, false, 12), n = s.length, A: P[] = [], B: P[] = [];
  s.forEach((p, i) => { const t = (i / (n - 1)) * (r.length - 1), k = Math.min(r.length - 2, Math.floor(t)), rr = r[k] + (r[k + 1] - r[k]) * (t - k), q = s[Math.min(n - 1, i + 1)], o = s[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; A.push([p[0] - (dy / l) * rr, p[1] + (dx / l) * rr]); B.push([p[0] + (dy / l) * rr, p[1] - (dx / l) * rr]); });
  return [...A, ...B.reverse()];
};

export { mix };
export const rect = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// Two bones from a fixed point towards a target. `want` scores the two places the joint could go.
// If the target is out of reach the limb stretches out straight towards it and stops.
export const joint = (a: P, to: P, u: number, f: number, want: (m: P) => number): { mid: P; end: P } => {
  const dx = to[0] - a[0], dy = to[1] - a[1], raw = Math.hypot(dx, dy) || 1, d = clamp(raw, Math.abs(u - f) + 2, u + f - 2);
  const ux = dx / raw, uy = dy / raw, k = (u * u - f * f + d * d) / (2 * d), h = Math.sqrt(Math.max(0, u * u - k * k));
  const at = (b: number): P => [a[0] + ux * k - uy * h * b, a[1] + uy * k + ux * h * b], m1 = at(1), m2 = at(-1);
  return { mid: want(m1) >= want(m2) ? m1 : m2, end: [a[0] + ux * d, a[1] + uy * d] };
};

export type Hand = "open" | "flat" | "grip" | "fist" | "point" | "rest";
// to: where the WRIST goes (the hand reaches about 45px further for the parent, 38 for the child).
// elbow: which way it points, default "out" from the body. turn: degrees added to the hand's direction.
export type Arm = { to: P; hand?: Hand; elbow?: "out" | "in" | "up" | "down"; turn?: number; thumb?: 1 | -1 };
export type ParentMood = "smile" | "happy" | "surprised" | "closed" | "unsure";
export type ChildMood = "cross" | "happy" | "oh" | "hidden" | "asleep" | "smile" | "crying" | "yawn" | "sad" | "scared" | "shout";
export type Outfit = { top: string; stripe?: string; long?: boolean; legs: string; longLegs?: boolean; shoes?: string };
// Every person says where their legs are. If the floor shows below what hides them, the legs must show too.
export type Legs = "stand" | "sit" | { hiddenBy: string };
export const TEE: Outfit = { top: PAL.white, stripe: PAL.tomato, legs: PAL.teal };
export const PYJAMAS: Outfit = { top: "#8fb8c9", stripe: PAL.white, long: true, legs: "#8fb8c9", longLegs: true };
export const COAT: Outfit = { top: PAL.mustard, long: true, legs: PAL.teal, longLegs: true, shoes: PAL.tomato };

// Another grown-up: the parent's body and pose, with their own hair, clothes and extras. Leave out for the parent.
export type Adult = { top?: string; legs?: string; hair?: string; cut?: "bob" | "short" | "long" | "bun" | "bald"; beard?: boolean; moustache?: boolean; glasses?: boolean; over?: (X: (a: P[]) => P[]) => void; hat?: (F: (a: P[]) => P[]) => void };

export const kit = (ctx: Ctx, env: Env) => {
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

  const clip = (shape: P[], draw: () => void) => { ctx.save(); ctx.beginPath(); shape.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.clip(); draw(); ctx.restore(); };

  // Move and scale whatever `draw` draws: the point (0, 0) lands on (dx, dy).
  const place = (dx: number, dy: number, s: number, draw: () => void) => { g.push(dx, dy, s); draw(); g.pop(); }; // not ctx.translate: the pen resets it
  // Plain lettering, for the picture sheet only. A scene never has words in it.
  const label = (text: string, x: number, y: number, size = 20) => { ctx.fillStyle = C.ink; ctx.font = `600 ${size}px sans-serif`; ctx.textAlign = "center"; ctx.fillText(text, x, y); };

  // Small shapes need a calmer pen: fewer points, less wobble, and less of the off-register shift.
  const Q = (pts: P[], w: number, shift = 0.35, step = 3) => { const sd = 300 + seed++, a = pts.length > 6 ? pts.filter((_, i) => i % step === 0 || i === pts.length - 1) : pts; g.push(REG[0] * shift, REG[1] * shift, 1); g.group("plain", () => g.pen(a, { w, color: C.ink, seed: sd, wobble: 0.12, opacity: 0.92, progress: 1 })); g.pop(); };
  // Fades what is already drawn inside `shape` towards the paper, so that what is drawn next, or left out, is the point of the picture.
  const veil = (shape: P[], amount = 0.72) => { ctx.save(); ctx.globalAlpha = amount; ctx.fillStyle = C.board; ctx.beginPath(); shape.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fill(); ctx.restore(); };
  // Straight-sided outline: every side its own stroke, so corners stay corners. L and Q round them off into loops.
  const box = (pts: P[], w = 1.8, closed = true) => (closed ? [...pts, pts[0]] : pts).slice(1).forEach((b, i) => { const a = pts[i]; Q([a, lerp(a, b, 0.5), b], w, 0.7); });
  // A hand, drawn once per pose. Local axes: wrist at 0,0, fingers towards -y, thumb on -x.
  const hand = (at: P, ang: number, pose: Hand, size: number, thumb: 1 | -1) => {
    const co = Math.cos(ang), si = Math.sin(ang), T = ([x, y]: P): P => { const X = x * thumb * size, Y = y * size; return [at[0] + X * co - Y * si, at[1] + X * si + Y * co]; }, M = (a: P[]) => a.map(T);
    const lw = 1.25 + size * 0.3;
    const finger = (a: P, b: P, r: number) => { S(limb(M([a, b]), [r * size, r * size]), C.skin); const e = T(b); S(ell(e[0], e[1], r * size, r * size, 0, 14), C.skin); };
    const uline = (a: P, b: P, r: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * r, ny = ((b[0] - a[0]) / l) * r, ex = ((b[0] - a[0]) / l) * r, ey = ((b[1] - a[1]) / l) * r; Q(sm(M([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] + ex, b[1] + ey], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]), false), lw); };
    if (pose === "open") { // a wave: short round fingers, gently fanned
      const F: [P, P, number][] = [[[-9.5, -22], [-14, -35], 4.9], [[-3.2, -25], [-4.6, -40], 5.1], [[3.4, -25], [5, -39.5], 5], [[9.6, -21.5], [13.6, -33], 4.5]];
      finger([-10, -9], [-21, -19], 5.2); F.forEach(([a, b, r]) => finger(a, b, r));
      S(sm(M([[-9, 3], [-13.5, -8], [-14, -20], [-8, -27], [0, -29], [9, -26], [14, -18], [12, -6], [8, 3]])), C.skin);
      uline([-12, -11], [-21, -19], 5.2); F.forEach(([a, b, r]) => uline(lerp(a, b, 0.25), b, r)); Q(M([[14, -19], [12.5, -7], [8.5, 2]]), lw); Q(M([[-12, -5], [-9.5, 2]]), lw);
    } else if (pose === "flat") { // fingers together: laid on something, stroking, covering eyes
      finger([-9, -10], [-16, -23], 5);
      const o: P[] = [[-9, 3], [-13, -9], [-13, -28], [-9, -39], [-1, -44], [8, -41], [13, -30], [13, -12], [9, 3]];
      S(sm(M(o)), C.skin); uline([-11, -13], [-16, -23], 5); Q(sm(M(o.slice(2)), false), lw); [-5.5, 1, 7.2].forEach((x, i) => Q(M([[x, [-41, -43, -40][i]], [x * 0.92, -29]]), lw * 0.75));
    } else if (pose === "grip") { // over an edge, or round a rail: back of the hand and four knuckles
      const o: P[] = [[-9, 3], [-15, -8], [-16, -20], [-13, -27], [0, -29], [13, -27], [16, -20], [15, -8], [9, 3]];
      S(sm(M(o)), C.skin); Q(sm(M(o.slice(1, -1)), false), lw); [-7.5, 0, 7.5].forEach((x) => Q(M([[x, -27.5], [x, -17]]), lw * 0.8));
    } else if (pose === "point") {
      finger([-6, -20], [-8, -42], 4.9); const o: P[] = [[-8, 3], [-13, -8], [-13, -20], [-5, -27], [7, -26], [14, -18], [13, -6], [8, 3]];
      S(sm(M(o)), C.skin); uline([-6.8, -27], [-8, -42], 4.9); Q(sm(M(o.slice(4)), false), lw); Q(M([[1.5, -25], [2, -15], [8, -13]]), lw * 0.8); Q(M([[-12, -9], [-4, -13]]), lw * 0.8);
    } else if (pose === "rest") { // relaxed, seen from the side: a mitten with a thumb
      const o: P[] = [[-8, 3], [-11, -9], [-11, -22], [-5, -34], [4, -35], [10, -25], [11, -9], [8, 3]];
      S(sm(M(o)), C.skin); finger([-7, -10], [-11, -22], 4.6); Q(sm(M(o.slice(3)), false), lw); uline([-8, -13], [-11.5, -22], 4.6);
    } else { // fist, closed round whatever is drawn before it
      const o: P[] = [[-8, 3], [-14, -7], [-15, -19], [-8, -27], [6, -28], [15, -20], [14, -6], [8, 3]];
      S(sm(M(o)), C.skin); Q(sm(M(o.slice(1, -1)), false), lw); [-13, -19].forEach((y) => Q(M([[1, y], [14, y + 0.5]]), lw * 0.75)); Q(M([[0, -25], [0.5, -9]]), lw * 0.75); finger([-9, -9], [-2, -15], 4.8); uline([-9, -10], [-2, -15], 4.8);
    }
  };
  // Fill, then a line down each side that stops short of the ends, so joints never show a seam.
  const tube = (c: P[], r: number[], col: string, w: number, ends = 0.05) => {
    S(limb(c, r), col); const o = limb(c, r), n = o.length / 2, k = Math.max(1, Math.round(n * ends));
    // At a sharp bend the inner edge folds over itself: leave out the part that lies inside the limb.
    const mid = sm(c), rad = (t: number) => { const x = t * (r.length - 1), a = Math.min(r.length - 2, Math.floor(x)); return r[a] + (r[a + 1] - r[a]) * (x - a); };
    const edge = (a: P[]) => a.filter((p) => mid.every((m, i) => Math.hypot(p[0] - m[0], p[1] - m[1]) > rad(i / (mid.length - 1)) * 0.93));
    [o.slice(k, n - 1), o.slice(n + 1, 2 * n - k)].map(edge).forEach((e) => { if (e.length > 2) Q(e, w, 0.8, 5); });
  };
  const arm = (sh: P, a: Arm, o: { u: number; f: number; r: [number, number, number]; size: number; col: string; long: boolean; stripe?: string; side: number }) => {
    const { mid, end } = joint(sh, a.to, o.u, o.f, (m) => ({ out: m[0] * o.side, in: -m[0] * o.side, up: -m[1], down: m[1] })[a.elbow ?? "out"]), ang = Math.atan2(end[1] - mid[1], end[0] - mid[0]) + Math.PI / 2 + ((a.turn ?? 0) * Math.PI) / 180;
    // Folded tighter than this, the sleeve hides the forearm and the hand seems to grow out of the shoulder.
    const fold = (Math.acos(clamp((o.u ** 2 + o.f ** 2 - Math.hypot(end[0] - sh[0], end[1] - sh[1]) ** 2) / (2 * o.u * o.f), -1, 1)) * 180) / Math.PI;
    if (fold < 34) throw new Error(`An arm is folded to ${Math.round(fold)} degrees, so it can't be seen: \`to\` [${a.to}] is too near the shoulder [${sh.map(Math.round)}]. Move the wrist at least ${Math.round(o.u * 0.66)} away.`);
    const line: P[] = [sh, lerp(sh, mid, 0.8), lerp(mid, end, 0.2), end], w = 1.4 + o.size * 0.5;
    const wrist = lerp(end, mid, -0.02);
    if (o.long) S(ell(sh[0], sh[1], o.r[0] + 3, o.r[0] + 3, 0, 16), o.col);
    hand(wrist, ang, a.hand ?? "rest", o.size, a.thumb ?? ((o.side > 0 ? 1 : -1) as 1 | -1));
    tube(line, o.long ? [o.r[0] + 2, o.r[1] + 2, o.r[2] + 2.5] : o.r, o.long ? o.col : C.skin, w);
    if (o.long) { const q = lerp(end, mid, 0.02), p = lerp(end, mid, 0.14); if (o.stripe) S(limb([q, p], [o.r[2] + 2.5, o.r[2] + 2.8]), o.stripe); const nx = -(mid[1] - end[1]) / o.f, ny = (mid[0] - end[0]) / o.f, R = o.r[2] + 2.5; L([[q[0] + nx * R, q[1] + ny * R], [q[0] - nx * R, q[1] - ny * R]], w * 0.8); }
    else { const h = lerp(sh, mid, 0.62), nx = -(mid[1] - sh[1]) / o.u, ny = (mid[0] - sh[0]) / o.u, R = o.r[0] + 6; S([[sh[0] + nx * R * 0.9, sh[1] + ny * R * 0.9], [h[0] + nx * R, h[1] + ny * R], [h[0] - nx * R, h[1] - ny * R], [sh[0] - nx * R * 0.9, sh[1] - ny * R * 0.9]], o.col);
      if (o.stripe) { const s0 = lerp(sh, mid, 0.3), s1 = lerp(sh, mid, 0.48); S([[s0[0] + nx * R, s0[1] + ny * R], [s1[0] + nx * R, s1[1] + ny * R], [s1[0] - nx * R, s1[1] - ny * R], [s0[0] - nx * R, s0[1] - ny * R]], o.stripe); }
      L([[sh[0] + nx * R * 0.9, sh[1] + ny * R * 0.9], [h[0] + nx * R, h[1] + ny * R], [h[0] - nx * R, h[1] - ny * R], [sh[0] - nx * R * 0.9, sh[1] - ny * R * 0.9]], 1.7); }
  };

  // ── THE CHILD ── (x, y) is the middle of the FACE. Standing, the feet are 384 below it.
  // girl: the same child with red-brown hair in two bunches.
  const childHead = (x: number, y: number, mood: ChildMood, girl = false) => {
    const HAIR = girl ? mix(C.tomato, C.hairA, 0.55) : C.hairC;
    if (girl) ([-1, 1] as const).forEach((d) => { const b = sm([[x + d * 56, y - 34], [x + d * 92, y - 40], [x + d * 106, y + 4], [x + d * 92, y + 52], [x + d * 74, y + 28], [x + d * 60, y - 6]]); S(b, HAIR); L([...b, b[0]], 1.8); S(ell(x + d * 62, y - 26, 10, 12), C.mustard); });
    S(ell(x - 57, y + 8, 11, 14), C.skin); S(ell(x + 57, y + 8, 11, 14), C.skin); L([[x - 60, y - 4], [x - 69, y + 8], [x - 60, y + 21]], 1.7); L([[x + 60, y - 4], [x + 69, y + 8], [x + 60, y + 21]], 1.7);
    S(sm([[x - 56, y - 16], [x - 40, y - 54], [x, y - 64], [x + 40, y - 54], [x + 56, y - 16], [x + 54, y + 22], [x + 30, y + 52], [x, y + 60], [x - 30, y + 52], [x - 54, y + 22]]), C.skin);
    S(sm([[x - 62, y - 2], [x - 62, y - 42], [x - 38, y - 72], [x - 8, y - 80], [x - 2, y - 98], [x + 14, y - 82], [x + 42, y - 70], [x + 62, y - 40], [x + 61, y - 2], [x + 48, y - 26], [x + 22, y - 40], [x + 6, y - 28], [x - 14, y - 42], [x - 34, y - 28], [x - 50, y - 24]]), HAIR);
    L([[x - 62, y - 2], [x - 62, y - 42], [x - 38, y - 72], [x - 8, y - 80], [x - 2, y - 98], [x + 14, y - 82], [x + 42, y - 70], [x + 62, y - 40], [x + 61, y - 2]], 1.9); L([[x - 54, y + 22], [x - 30, y + 52], [x, y + 60], [x + 30, y + 52], [x + 54, y + 22]], 2);
    S(ell(x - 34, y + 22, 12, 8), C.blush); S(ell(x + 34, y + 22, 12, 8), C.blush); L([[x - 5, y + 13], [x + 1, y + 17], [x + 6, y + 13]], 1.8);
    if (mood === "happy") { L(sm([[x - 32, y + 5], [x - 22, y - 6], [x - 12, y + 5]], false), 3); L(sm([[x + 12, y + 5], [x + 22, y - 6], [x + 32, y + 5]], false), 3); S(sm([[x - 20, y + 25], [x, y + 29], [x + 20, y + 25], [x + 12, y + 43], [x, y + 48], [x - 12, y + 43]]), C.red); S(sm([[x - 17, y + 26], [x, y + 30], [x + 17, y + 26], [x, y + 35]]), C.white); L([[x - 23, y + 24], [x, y + 29], [x + 23, y + 24]], 1.8); }
    else if (mood === "oh") { S(ell(x - 20, y + 1, 5, 6.4), C.dark); S(ell(x + 23, y + 1, 5, 6.4), C.dark); L(sm([[x - 33, y - 16], [x - 21, y - 23], [x - 9, y - 17]], false), 3, C.hairC); L(sm([[x + 11, y - 17], [x + 23, y - 23], [x + 34, y - 16]], false), 3, C.hairC); S(ell(x + 1, y + 37, 8, 9), C.red); L(ell(x + 1, y + 37, 8, 9, 0, 14).concat([[x + 9, y + 37]]), 1.8); }
    else if (mood === "asleep") { L(sm([[x - 32, y - 1], [x - 22, y + 6], [x - 12, y - 1]], false), 3); L(sm([[x + 12, y - 1], [x + 22, y + 6], [x + 32, y - 1]], false), 3); L(sm([[x - 10, y + 34], [x + 1, y + 40], [x + 12, y + 34]], false), 2.8); }
    else if (mood === "smile") { S(ell(x - 20, y + 1, 4.6, 5.8), C.dark); S(ell(x + 21, y + 1, 4.6, 5.8), C.dark); L(sm([[x - 32, y - 16], [x - 21, y - 20], [x - 10, y - 15]], false), 3, C.hairC); L(sm([[x + 10, y - 15], [x + 21, y - 20], [x + 32, y - 16]], false), 3, C.hairC); L(sm([[x - 20, y + 30], [x, y + 41], [x + 20, y + 30]], false), 3); }
    else if (mood === "yawn") { L(sm([[x - 32, y - 1], [x - 22, y + 6], [x - 12, y - 1]], false), 3); L(sm([[x + 12, y - 1], [x + 22, y + 6], [x + 32, y - 1]], false), 3); S(ell(x + 1, y + 35, 14, 17), C.red); L(ell(x + 1, y + 35, 14, 17, 0, 18).concat([[x + 15, y + 35]]), 1.8); }
    else if (mood === "crying") { // eyes screwed up, brows up in the middle, a wide open mouth and two tears
      L(sm([[x - 32, y - 1], [x - 22, y + 6], [x - 12, y - 1]], false), 3); L(sm([[x + 12, y - 1], [x + 22, y + 6], [x + 32, y - 1]], false), 3);
      L([[x - 34, y - 13], [x - 22, y - 19], [x - 11, y - 26]], 3.2, C.hairC); L([[x + 11, y - 26], [x + 22, y - 19], [x + 34, y - 13]], 3.2, C.hairC);
      S(sm([[x - 16, y + 45], [x - 10, y + 30], [x, y + 26], [x + 10, y + 30], [x + 16, y + 45], [x, y + 41]]), C.red); L(sm([[x - 17, y + 46], [x - 10, y + 30], [x, y + 26], [x + 10, y + 30], [x + 17, y + 46]], false), 2);
      ([-1, 1] as const).forEach((d) => { const t = sm([[x + d * 27, y + 9], [x + d * 35, y + 26], [x + d * 28, y + 35], [x + d * 20, y + 26]]); S(t, C.tile); Q(t, 1.2); });
    }
    else if (mood === "sad" || mood === "scared") { // brows up in the middle; sad looks down with a turned-down mouth, scared has wide eyes and a wavy one
      const wide = mood === "scared"; ([-1, 1] as const).forEach((d) => { if (wide) { S(ell(x + d * 21, y + 1, 11, 13), C.white); L(ell(x + d * 21, y + 1, 11, 13, 0, 16).concat([[x + d * 21 + 11, y + 1]]), 1.5); } S(ell(x + d * 21, y + (wide ? 1 : 4), 4.8, 5.8), C.dark); L([[x + d * 34, y - 14], [x + d * 22, y - 21], [x + d * 11, y - 29]], 3.2, C.hairC); });
      L(wide ? [[x - 18, y + 36], [x - 9, y + 31], [x, y + 37], [x + 9, y + 31], [x + 18, y + 36]] : sm([[x - 17, y + 43], [x, y + 32], [x + 17, y + 43]], false), 3); }
    else if (mood === "shout") { ([-1, 1] as const).forEach((d) => { S(ell(x + d * 21, y - 2, 4.8, 5.6), C.dark); L([[x + d * 36, y - 24], [x + d * 22, y - 18], [x + d * 9, y - 12]], 3.4, C.hairC); });
      const m = ell(x, y + 35, 21, 19); S(m, C.red); S(ell(x, y + 46, 12, 6), C.pink); S(rect(x - 13, y + 18, 26, 6), C.white); L([...m, m[0]], 1.9); }
    else if (mood === "hidden") L(sm([[x - 11, y + 38], [x, y + 41], [x + 12, y + 37]], false), 3);
    else { S(ell(x - 24, y + 1, 4.6, 5.6), C.dark); S(ell(x + 16, y + 1, 4.6, 5.6), C.dark); L([[x - 38, y - 19], [x - 24, y - 14], [x - 12, y - 7]], 3.4, C.hairC); L([[x + 4, y - 7], [x + 16, y - 14], [x + 31, y - 19]], 3.4, C.hairC); L(sm([[x - 16, y + 41], [x - 2, y + 32], [x + 13, y + 40]], false), 3); }
  };
  type ChildO = { x: number; y: number; mood: ChildMood; outfit?: Outfit; girl?: boolean; legs: Legs | "floor" | "run" | "jump"; left?: Arm | null; right?: Arm | null; armsFirst?: boolean };
  type ArmsO = { x: number; y: number; outfit?: Outfit };
  const CH = { u: 62, f: 56, r: [15.5, 13.5, 11] as [number, number, number], size: 0.92 };
  // `left` and `right` are the picture's left and right. Arms go over the body and under the head.
  const childArm = (o: ArmsO, side: 1 | -1, a: Arm) => { const f = o.outfit ?? TEE; arm([o.x + side * 55, o.y + 104], a, { ...CH, col: f.top, long: !!f.long, stripe: f.stripe, side }); };
  const child = (o: ChildO) => {
    const { x } = o, y = o.y - 520, f = o.outfit ?? TEE, legs = o.legs, X = (a: P[]) => a.map(([p, q]): P => [p + x, q + y]);
    if (legs === "stand") [-1, 1].forEach((s) => {
      const col = f.longLegs ? f.legs : C.skin; tube(X([[s * 28, 780], [s * 30, 846], [s * 30, 886]]), f.longLegs ? [27, 22, 19] : [21, 17, 13], col, 1.9);
      if (f.shoes) { S(sm(X([[s * 30 - 19, 878], [s * 30 + 19, 878], [s * 34 + 25, 898], [s * 34 + 20, 908], [s * 34 - 20, 908], [s * 34 - 25, 898]])), f.shoes); L(sm(X([[s * 30 - 19, 880], [s * 34 - 25, 898], [s * 34 - 20, 908], [s * 34 + 20, 908], [s * 34 + 25, 898], [s * 30 + 19, 880]]), false), 1.9); }
      else { S(sm(X([[s * 31 - 14, 876], [s * 31 + 14, 876], [s * 37 + 19, 897], [s * 35, 905], [s * 37 - 19, 897]])), C.skin); L(sm(X([[s * 31 - 14, 880], [s * 37 - 19, 897], [s * 35, 905], [s * 37 + 19, 897], [s * 31 + 14, 880]]), false), 1.9); [-6, 1, 8].forEach((d) => L(X([[s * 36 + d, 895], [s * 36 + d, 902]]), 1.2)); }
    });
    if (legs === "run" || legs === "jump") [-1, 1].forEach((s) => { // run: to the right, one knee up and one foot off the ground behind. jump: both feet tucked up
      const col = f.longLegs ? f.legs : C.skin, line: P[] = legs === "jump" ? [[s * 28, 780], [s * 74, 806], [s * 52, 856]] : s > 0 ? [[28, 776], [92, 796], [96, 858]] : [[-28, 780], [-46, 836], [-112, 846]], to = X([line[2]])[0];
      tube(X(line), f.longLegs ? [27, 22, 18] : [22, 18, 13], col, 1.9); const back = legs === "run" && s < 0, shoe = back ? ell(to[0] - 14, to[1] + 6, 14, 28, 0.12) : ell(to[0] + (legs === "run" ? 14 : s * 8), to[1] + 14, 29, 15, 0); S(shoe, f.shoes ?? C.skin); L([...shoe, shoe[0]], 1.9);
      const lap = X(ell(s * 34, 768, 40, 34, s * 0.4)); S(lap, f.legs); L(lap.slice(s < 0 ? 4 : 0, s < 0 ? 18 : 11), 1.8);
    });
    if (legs === "floor") [-1, 1].forEach((s) => { // sitting on the floor, legs out towards us and apart. The floor is 300 below the face
      const col = f.longLegs ? f.legs : C.skin, shoe = f.shoes ?? C.skin; tube(X([[s * 40, 772], [s * 82, 792], [s * 118, 800]]), f.longLegs ? [27, 22, 18] : [22, 18, 14], col, 1.9);
      const sole = X(ell(s * 128, 794, 17, 25, s * 0.25)); S(sole, shoe); L([...sole, sole[0]], 1.9); const lap = X(ell(s * 38, 768, 42, 27, s * 0.2)); S(lap, f.legs); L(lap.slice(s < 0 ? 4 : 0, s < 0 ? 16 : 11), 1.8);
    });
    if (legs === "sit") [-1, 1].forEach((s) => { // facing us: short thighs, shins straight down
      const col = f.longLegs ? f.legs : C.skin; tube(X([[s * 36, 776], [s * 38, 830], [s * 36, 852]]), f.longLegs ? [23, 21, 18] : [19, 16, 13], col, 1.9); const shoe = f.shoes ?? C.skin; S(sm(X([[s * 36 - 15, 846], [s * 36 + 15, 846], [s * 40 + 18, 866], [s * 38, 874], [s * 40 - 18, 866]])), shoe); L(sm(X([[s * 36 - 15, 850], [s * 40 - 18, 866], [s * 38, 874], [s * 40 + 18, 866], [s * 36 + 15, 850]]), false), 1.9);
      S(ell(x + s * 36, 762 + y, 32, 25), f.legs); L(sm(X([[s * 36 - 30, 770], [s * 36 - 20, 784], [s * 36, 788], [s * 36 + 20, 784], [s * 36 + 30, 770]]), false), 1.8);
    });
    if (legs === "stand") { S(sm(X([[-58, 730], [58, 730], [62, 796], [56, f.longLegs ? 806 : 822], [8, f.longLegs ? 810 : 820], [0, 792], [-8, f.longLegs ? 810 : 820], [-56, f.longLegs ? 806 : 822], [-62, 796]])), f.legs); if (!f.longLegs) L(X([[-60, 760], [-62, 800], [-56, 822], [-8, 820], [0, 790], [8, 820], [56, 822], [62, 800], [60, 760]]), 2); else { L(X([[-60, 755], [-60, 800]]), 2); L(X([[60, 755], [60, 800]]), 2); } }
    S(X([[-16, 560], [16, 560], [18, 606], [-18, 606]]), C.skinD);
    const tee = sm(X([[-24, 592], [0, 602], [24, 592], [56, 606], [66, 644], [61, 700], [64, 752], [0, 760], [-64, 752], [-61, 700], [-66, 644], [-56, 606]]));
    S(tee, f.top); if (f.stripe) clip(tee, () => [622, 654, 686, 718, 748].forEach((q) => S(X([[-90, q], [0, q + 5], [90, q], [90, q + 14], [0, q + 19], [-90, q + 14]]), f.stripe!)));
    L(X([[-61, 690], [-61, 700], [-64, 752], [0, 760], [64, 752], [61, 700], [61, 690]]), 2.1); L(X([[-24, 592], [0, 602], [24, 592]]), 1.8); L(X([[-24, 592], [-50, 603]]), 2); L(X([[24, 592], [50, 603]]), 2);
    if (o.left && !o.armsFirst) childArm(o, -1, o.left); if (o.right && !o.armsFirst) childArm(o, 1, o.right);
    childHead(x, o.y, o.mood, o.girl);
    if (o.left && o.armsFirst) childArm(o, -1, o.left); if (o.right && o.armsFirst) childArm(o, 1, o.right); // armsFirst: hands in FRONT of the face
  };
  // Arms folded tight across the chest: the one pose that is two arms at once. Long sleeves are the top's own colour, so they
  // are drawn a little darker, with cuffs, and both hands show: otherwise one hand seems to float on the chest.
  const foldedArms = (o: ArmsO) => { const f = o.outfit ?? TEE, x = o.x, y = o.y - 520, X = (a: P[]) => a.map(([p, q]): P => [p + x, q + y]), col = f.long ? mix(f.top, C.dark, 0.06) : C.skin;
    if (f.long) ([1, -1] as const).forEach((s) => S(ell(x + s * 57, y + 632, 17, 17), col));
    tube(X([[58, 632], [72, 676], [58, 694], [-26, 674]]), [15, 14, 13, 11], col, 1.9); tube(X([[-58, 632], [-73, 682], [-58, 702], [34, 672]]), [15, 14, 13.5, 11], col, 1.9);
    hand([x + 32, y + 673], 1.28, "flat", 0.8, -1);
    if (f.long) { hand([x - 30, y + 666], -1.15, "flat", 0.8, 1); L(X([[30, 660], [35, 684]]), 1.9); L(X([[-27, 653], [-33, 678]]), 1.9); }
    ([1, -1] as const).forEach((s) => { const cap = X([[s * 38, 604], [s * 60, 612], [s * 82, 654], [s * 46, 664]]); if (!f.long) { S(cap, f.top); if (f.stripe) S(X([[s * 43, 636], [s * 73, 632], [s * 78, 645], [s * 44, 649]]), f.stripe); L(X([[s * 52, 606], [s * 62, 613], [s * 83, 654], [s * 46, 664]]), 1.8); } });
  };
  // Only the hand of that arm, drawn again so the fingers close over a thing's edge. Arm, then thing, then this.
  const childHand = (o: ArmsO, side: 1 | -1, a: Arm) => { const { mid, end } = joint([o.x + side * 55, o.y + 104], a.to, CH.u, CH.f, (m) => ({ out: m[0] * side, in: -m[0] * side, up: -m[1], down: m[1] })[a.elbow ?? "out"]);
    hand(lerp(end, mid, -0.02), Math.atan2(end[1] - mid[1], end[0] - mid[0]) + Math.PI / 2 + ((a.turn ?? 0) * Math.PI) / 180, a.hand ?? "rest", CH.size, a.thumb ?? side); };
  // Slumped at a table: forearms folded on its top (at y `top`), under the chin. The face goes at `top` - 80.
  const chinOnArms = (x: number, top: number, f: Outfit = TEE) => {
    ([-1, 1] as const).forEach((s) => tube([[x + s * 62, top - 4], [x + s * 40, top - 9], [x + s * 18, top - 11]], [11, 10, 9], C.skin, 1.6));
    ([-1, 1] as const).forEach((s) => tube([[x + s * 64, top - 2], [x + s * 48, top - 6]], [13, 12], f.top, 1.4)); // short sleeves, so the child stays dressed
    ([-1, 1] as const).forEach((s) => hand([x + s * 18, top - 11], Math.atan2(s * 7, -s * 44) + Math.PI / 2, "flat", CH.size, -s as 1 | -1));
  };
  // The cross child: arms folded, scowling. Use this, not the three calls it makes.
  const crossChild = (o: Omit<ChildO, "mood">) => { child({ ...o, mood: "cross" }); foldedArms(o); childHead(o.x, o.y, "cross"); };

  // ── THE PARENT ── (x, y) is the middle of the FACE. Standing, the feet are 584 below it.
  type ParentO = { as?: Adult; x: number; y: number; look: 1 | -1; mood?: ParentMood; legs: Legs; left?: Arm | null; right?: Arm | null };
  const PA = { u: 96, f: 88, r: [24, 20, 13.5] as [number, number, number], size: 1.16 };
  const parentArm = (o: { x: number; y: number; as?: Adult }, side: 1 | -1, a: Arm) => arm([o.x + 4 + side * 76, o.y + 142], a, { ...PA, col: o.as?.top ?? C.jumper, long: true, side });
  const parent = (o: ParentO) => {
    const A = o.as ?? {}, HAIR = A.hair ?? C.hairA, TOP = A.top ?? C.jumper, LEG = A.legs ?? C.trouser, cut = A.cut ?? "bob", { x, y } = o, k = -o.look, mood = o.mood ?? "smile", legs = o.legs, hidden = typeof legs === "object", X = (a: P[]) => a.map(([p, q]): P => [p + x, q + y]), F = (a: P[]) => a.map(([p, q]): P => [x + p * k, q + y]);
    if (legs === "stand") [-1, 1].forEach((s) => { tube(X([[4 + s * 42, 370], [4 + s * 44, 470], [4 + s * 42, 566]]), [44, 33, 25], LEG, 2); S(sm(X([[4 + s * 42 - 26, 556], [4 + s * 42 + 26, 556], [4 + s * 50 + 34, 578], [4 + s * 50 + 28, 590], [4 + s * 50 - 28, 590], [4 + s * 50 - 34, 578]])), C.hairA); L(sm(X([[4 + s * 50 - 34, 578], [4 + s * 50 - 28, 590], [4 + s * 50 + 28, 590], [4 + s * 50 + 34, 578]]), false), 2); });
    if (legs === "sit") [-1, 1].forEach((s) => { tube(X([[4 + s * 54, 372], [4 + s * 58, 450], [4 + s * 54, 520]]), [36, 30, 24], LEG, 2); S(sm(X([[4 + s * 54 - 25, 510], [4 + s * 54 + 25, 510], [4 + s * 60 + 30, 534], [4 + s * 60, 544], [4 + s * 60 - 30, 534]])), C.hairA); S(ell(x + 4 + s * 54, y + 350, 48, 36), LEG); L(sm(X([[4 + s * 54 - 46, 356], [4 + s * 54 - 28, 380], [4 + s * 54, 387], [4 + s * 54 + 28, 380], [4 + s * 54 + 46, 356]]), false), 2); });
    const body = sm(X([[-88, 138], [-54, 104], [-12, 92], [38, 92], [84, 108], [104, 142], [98, 230], [104, hidden ? 340 : 366], [4, hidden ? 350 : 376], [-96, hidden ? 340 : 366], [-90, 230]]));
    S(body, TOP); D([x + 46, y + 180], [x + 56, y + 290], 28, mix(TOP, "#ffffff", 0.22));
    S(X([[-18, 52], [34, 52], [38, 98], [8, 112], [-22, 98]]), C.skinD); S(sm(X([[-26, 94], [8, 110], [42, 94], [48, 106], [8, 126], [-32, 106]])), C.white);
    L(X([[-88, 138], [-54, 104], [-26, 95]]), 2.2); L(X([[42, 95], [84, 108], [104, 142]]), 2.2); L(X([[-90, 200], [-90, 230], [-96, 335]]), 2.2); L(X([[98, 200], [98, 230], [104, 335]]), 2.2); if (!hidden) L(X([[-94, 364], [4, 376], [102, 364]]), 2); A.over?.(X);
    // head: drawn facing left, mirrored to face right
    if (cut === "bun") { S(ell(x + 44 * k, y - 92, 30, 27), HAIR); L(ell(x + 44 * k, y - 92, 30, 27).slice(12, 26), 1.8); }
    S(sm(F(cut === "bob" ? [[6, -86], [52, -74], [76, -30], [76, 22], [58, 52], [20, 40], [-20, -40], [-40, -60], [-20, -80]] : cut === "long" ? [[6, -86], [52, -74], [78, -30], [84, 40], [92, 118], [60, 134], [26, 100], [20, 20], [-20, -40], [-20, -80]] : [[6, -84], [48, -74], [67, -34], [64, 6], [50, 18], [20, 0], [-20, -40], [-40, -60], [-20, -80]])), HAIR);
    S(sm(F([[-54, -22], [-44, -54], [-6, -68], [34, -54], [50, -12], [44, 30], [14, 62], [-16, 66], [-42, 48], [-52, 16]])), C.skin);
    if (cut === "bald") S(sm(F([[-54, -14], [-46, -58], [-8, -84], [34, -72], [50, -30], [30, 0], [-20, 0]])), C.skin); else S(sm(F([[-56, -28], [-50, -66], [-14, -92], [36, -86], [68, -50], [62, -6], [48, 8], [42, -24], [12, -46], [-22, -42]])), HAIR);
    if (A.beard) S(sm(F([[-50, 10], [-40, 22], [-14, 24], [16, 22], [42, 0], [46, 32], [16, 72], [-18, 76], [-46, 54]])), HAIR);
    S(ell(x + 50 * k, y + 8, 10, 15, 0.15 * k), C.skin); L(F([[46, -4], [58, -2], [58, 14], [48, 22]]), 1.7);
    S(ell(x - 36 * k, y + 24, 9, 6.5), C.blush); S(ell(x + 20 * k, y + 24, 11, 7), C.blush);
    if (mood === "closed" || mood === "happy") { const u = mood === "happy" ? -1 : 1; L(sm(F([[-38, -3], [-30, -3 + u * 6], [-22, -3]]), false), 2.8); L(sm(F([[-3, -3], [6, -3 + u * 6], [15, -3]]), false), 2.8); }
    else { const r = mood === "surprised" ? 1.25 : 1; S(ell(x - 30 * k, y - 4, 4 * r, 5.4 * r), C.dark); S(ell(x + 6 * k, y - 4, 4 * r, 5.4 * r), C.dark); }
    const br = mood === "surprised" ? -8 : 0, un = mood === "unsure" ? 6 : 0; L(F([[-38, -21 + br + un], [-29, -26 + br], [-20, -22 + br]]), 2.4, cut === "bald" || cut === "bun" ? mix(HAIR, C.dark, 0.35) : HAIR); L(F([[-2, -23 + br], [8, -27 + br], [17, -21 + br + un]]), 2.4, cut === "bald" || cut === "bun" ? mix(HAIR, C.dark, 0.35) : HAIR);
    L(F([[-14, -4], [-22, 14], [-12, 17]]), 1.9);
    if (mood === "surprised") { S(ell(x - 11 * k, y + 40, 8.5, 10.5), C.red); L(ell(x - 11 * k, y + 40, 8.5, 10.5, 0, 14).concat([[x - 11 * k + 8.5, y + 40]]), 1.8); }
    else if (mood === "unsure") L(sm(F([[-28, 40], [-16, 35], [-6, 40], [6, 35]]), false), 2.8);
    else if (mood === "closed") L(sm(F([[-30, 32], [-12, 41], [8, 31]]), false), 2.6);
    else { S(sm(F([[-32, 30], [-12, 35], [8, 29], [0, 45], [-14, 50], [-26, 44]])), C.red); S(sm(F([[-29, 31], [-12, 36], [5, 30], [-11, 40]])), C.white); L(F([[-35, 28], [-12, 35], [11, 27]]), 1.8); }
    L(F([[-54, -18], [-52, 16], [-42, 48], [-16, 66], [14, 62], [44, 30]]), 2); L(F(cut === "bob" ? [[-50, -66], [-14, -92], [36, -86], [68, -50], [77, 10], [58, 52]] : cut === "long" ? [[-50, -66], [-14, -92], [36, -86], [70, -50], [84, 40], [92, 118]] : cut === "bald" ? [[-52, -30], [-44, -60], [-8, -84], [34, -74], [62, -40]] : [[-50, -66], [-14, -92], [36, -86], [66, -50], [65, 4]]), 2); if (cut !== "bald") L(F([[-8, -84], [26, -66], [44, -36]]), 1.3);
    if (A.moustache) S(sm(F([[-34, 30], [-14, 20], [10, 29], [-4, 32], [-14, 28], [-24, 34]])), HAIR);
    if (A.glasses) { L(ell(x - 30 * k, y - 3, 15, 14, 0, 18).concat([[x - 30 * k + 15, y - 3]]), 1.8); L(ell(x + 8 * k, y - 3, 15, 14, 0, 18).concat([[x + 8 * k + 15, y - 3]]), 1.8); L(F([[23, -4], [46, -6]]), 1.6); }
    A.hat?.(F);
    if (o.left) parentArm(o, -1, o.left); if (o.right) parentArm(o, 1, o.right);
  };

  // ── ROOM PIECES most scenes want ──
  const wall = (col: string = C.board) => { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) D([60 + i * 150, 60 + (i % 3) * 110], [220 + i * 150, 54 + (i % 3) * 110], 30, mix(col, "#ffffff", 0.6)); };
  const floor = (y = 740, col: string = C.floor, dark: string = C.floorD) => { S(rect(-10, y - 2, W + 20, H - y + 20), col); for (let i = 0; i < 9; i++) D([(i * 251) % 900, y + 30 + i * 25], [((i * 251) % 900) + 220, y + 28 + i * 25], 18, dark); L([[-10, y], [W + 10, y - 1]], 2); };
  const window = (x: number, y: number, time: "night" | "day" | "dusk", curtains: string | null = C.tomato) => { const o = (a: P[]) => a.map(([p, q]): P => [p + x - 70, q + y - 70]), sky = { night: C.night, day: "#a9d3dc", dusk: "#e9a77c" }[time];
    S(o(rect(70, 70, 236, 262)), C.white); S(o(rect(88, 88, 200, 226)), sky); const q = o([[92, 270], [284, 262], [236, 142], [247, 136]]); D(q[0], q[1], 60, mix(sky, time === "night" ? C.pink : "#ffffff", 0.4));
    S(ell(q[2][0], q[2][1], 27, 27), time === "day" ? C.mustard : time === "dusk" ? C.tomato : C.moon); if (time === "night") { S(ell(q[3][0], q[3][1], 22, 23), C.night); o([[120, 130], [160, 178], [124, 214], [208, 218]]).forEach(([a, b]) => S(ell(a, b, 3.4, 3.4, 0, 8), C.moon)); }
    S(o(rect(183, 88, 9, 226)), C.white); S(o(rect(88, 196, 200, 9)), C.white); L(o([[70, 332], [70, 70], [306, 70], [306, 332]]), 2); L(o([[56, 336], [322, 334]]), 3.2);
    if (curtains) { S(sm(o([[54, 52], [128, 54], [116, 130], [84, 210], [60, 262], [48, 160]])), curtains); S(sm(o([[322, 52], [250, 54], [262, 130], [294, 210], [318, 262], [330, 160]])), curtains); [[74, 62, 72, 220], [96, 62, 88, 170], [302, 62, 304, 220], [280, 62, 288, 170]].forEach(([a, b, c, d]) => L(o([[a, b], [c, d]]), 1.4)); L(o([[36, 50], [342, 48]]), 4); } };
  const rug = (cx: number, cy: number, w: number, h: number, col: string = C.teal) => { S(ell(cx, cy, w / 2, h / 2, 0, 30), col); S(ell(cx, cy, w / 2 - 38, h / 2 - 16, 0, 30), mix(col, C.tile, 0.55)); L(ell(cx, cy, w / 2, h / 2, 0, 30).slice(14, 30), 1.8); };
  const shadow = (cx: number, cy: number, w: number, col: string) => S(ell(cx, cy, w / 2, 11), mix(col, C.dark, 0.35));
  const finish = () => g.paper("coldpress", 0.14);
  return { g, S, L, Q, box, D, tube, clip, veil, place, label, hand, child, childHead, childArm, foldedArms, childHand, chinOnArms, crossChild, parent, parentArm, wall, floor, window, rug, shadow, finish };
};
export type Kit = ReturnType<typeof kit>;
export const film = (title: string, states: string[], paint: (k: Kit, st: string) => void): Film => ({
  meta: { title, W, H, fps: 30, bpm: 60, durationFrames: states.length * 30 }, assets: { images: {} },
  shots: states.map((id, i) => ({ id, start: i * 30, end: (i + 1) * 30, draw: (c: Ctx, _l: number, e: Env) => { const k = kit(c, e); paint(k, id); k.finish(); } })),
});

// ── THE OTHER GROWN-UPS ── each is the parent with a different look: k.parent({ as: grandma, ... }), and the same `as` for k.parentArm.
export const people = ({ S, L }: Kit) => {
  const partner: Adult = { cut: "short", hair: PAL.hairC, beard: true, top: mix(PAL.leaf, PAL.teal, 0.35), legs: PAL.trouser };
  const grandma: Adult = { cut: "bun", hair: PAL.grey, glasses: true, top: PAL.red, legs: mix(PAL.jumper, PAL.pink, 0.55) };
  const grandpa: Adult = { cut: "bald", hair: PAL.grey, moustache: true, top: PAL.mustard, legs: PAL.trouser };
  // White coat over a green top. The stethoscope is a prop, so that it can be used: props.ts, stethoscope
  const doctor: Adult = { cut: "long", hair: PAL.hairC, top: PAL.white, legs: PAL.teal, over: (X) => {
    S(X([[-26, 104], [8, 126], [42, 104], [26, 210], [8, 232], [-10, 210]]), PAL.tile); L(X([[-30, 104], [-14, 190], [8, 232]]), 1.8); L(X([[46, 104], [28, 190], [8, 232]]), 1.8); L(X([[8, 232], [8, 366]]), 1.8);
    S(X([[44, 250], [82, 250], [80, 292], [46, 292]]), mix(PAL.white, PAL.shade, 0.6)); L(X([[44, 250], [82, 250]]), 1.6); } };
  const seller: Adult = { cut: "short", hair: PAL.hairA, moustache: true, top: PAL.white, legs: PAL.trouser,
    over: (X) => { S(X([[-50, 150], [58, 150], [90, 366], [-84, 366]]), PAL.leaf); L(X([[-40, 104], [-48, 150], [58, 150], [48, 104]]), 3); L(X([[-48, 150], [-82, 360]]), 1.8); L(X([[58, 150], [88, 360]]), 1.8); },
    hat: (F) => { S(sm(F([[-62, -48], [-44, -92], [6, -112], [54, -92], [68, -48], [6, -58]])), PAL.teal); S(sm(F([[-84, -40], [-56, -58], [-10, -58], [-10, -46], [-58, -38]])), mix(PAL.teal, PAL.dark, 0.3)); L(F([[-62, -48], [-44, -92], [6, -112], [54, -92], [68, -48]]), 2); } };
  const waiter: Adult = { cut: "short", hair: PAL.hairA, top: PAL.white, legs: PAL.dark, over: (X) => { S(X([[-72, 120], [-22, 104], [8, 220], [38, 104], [88, 122], [92, 300], [8, 320], [-82, 300]]), PAL.teal); S(X([[-14, 112], [8, 122], [30, 112], [30, 134], [8, 124], [-14, 134]]), PAL.red); L(X([[-22, 104], [8, 220], [38, 104]]), 1.8); [240, 274].forEach((v) => { const p = X([[8, v]])[0]; S(ell(p[0], p[1], 4.5, 4.5), PAL.mustard); }); } };
  const older: Adult = { cut: "long", hair: PAL.hairC, top: PAL.mustard, legs: PAL.jumper, over: (X) => { S(X([[-36, 236], [44, 236], [58, 300], [-50, 300]]), mix(PAL.mustard, PAL.dark, 0.14)); L(X([[-50, 300], [-36, 236], [44, 236], [58, 300]]), 1.7); L(X([[-12, 112], [-14, 164]]), 2.4); L(X([[26, 112], [28, 164]]), 2.4); } };
  const friendA: Adult = { cut: "long", hair: mix(PAL.tomato, PAL.hairA, 0.35), top: PAL.mustard, legs: PAL.teal };
  const friendB: Adult = { cut: "short", hair: PAL.hairA, glasses: true, top: PAL.pink, legs: PAL.jumper };
  // Only in the tale (taleScene.ts)
  const poor: Adult = { cut: "bob", hair: mix(PAL.hairA, PAL.floorD, 0.4), beard: true, top: mix(PAL.hairA, PAL.shade, 0.35), legs: mix(PAL.trouser, PAL.floorD, 0.3), over: (X) => { S(X([[20, 270], [58, 266], [62, 306], [24, 310]]), PAL.tomato); L(X([[20, 270], [58, 266], [62, 306], [24, 310], [20, 270]]), 1.4); L(X([[-92, 250], [102, 250]]), 7, PAL.hairA); },
    hat: (F) => { S(sm(F([[-92, -44], [-50, -56], [40, -58], [92, -40], [40, -34], [-40, -34]])), PAL.floorD); S(sm(F([[-52, -50], [-30, -118], [10, -128], [46, -106], [58, -52]])), PAL.floorD); L(sm(F([[-92, -44], [-52, -52], [-30, -118], [10, -128], [46, -106], [58, -52], [92, -40]]), false), 2); } };
  const prince: Adult = { cut: "short", hair: PAL.hairA, top: PAL.teal, legs: PAL.white,
    over: (X) => { S(X([[-20, 108], [36, 108], [22, 366], [-8, 366]]), PAL.mustard); L(X([[-20, 108], [-8, 366]]), 1.6); L(X([[36, 108], [22, 366]]), 1.6); L(X([[-90, 262], [98, 262]]), 7, PAL.hairA); },
    hat: (F) => { const c = F([[-50, -58], [-58, -122], [-26, -92], [4, -134], [34, -92], [66, -122], [58, -58]]); S(c, PAL.mustard); L([...c, c[0]], 1.8); } };
  return { partner, grandma, grandpa, doctor, seller, waiter, older, friendA, friendB, poor, prince };
};
