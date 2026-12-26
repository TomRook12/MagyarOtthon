// PARK · "Time to leave the park" (data: ../final/park.mjs). Characters come from cast.ts.
import { ell, film, limb, mix, PAL as C, rect, sm, TEE, W, type Kit } from "./cast";
import type { P } from "./core";

const SKY = mix(C.board, C.mustard, 0.3), SKY_DUSK = mix(mix(C.board, C.mustard, 0.3), C.pink, 0.45);
const GRASS = mix(C.leaf, C.white, 0.22), GRASS_D = mix(C.leaf, C.dark, 0.22);
const TREE = mix(C.leaf, C.teal, 0.2), TREE_L = mix(C.leaf, C.white, 0.35), WOOD = mix(C.hairA, C.floorD, 0.4), SEAT = mix(C.floorD, C.mustard, 0.3);
const KID = { ...TEE, shoes: C.tomato }; // the child always has shoes on
const PX = 230, PY = 300; // the swing's beam, at the middle of its top
const BALL: [number, number, number] = [482, 884, 66]; // x, y, radius

// a swing: seat centre (sx, sy), seat half width hw, and where each rope leaves the beam (tl, tr: offsets from PX)
type Swing = { sx: number; sy: number; hw: number; tl: number; tr: number };
const REST: Swing = { sx: PX, sy: 790, hw: 75, tl: -75, tr: 75 }; // hanging still
const HIGH: Swing = { sx: 290, sy: 700, hw: 95, tl: -75, tr: 140 }; // swung up and across in "more"
// x of a rope (side -1 = left, +1 = right) at height y: the rope runs in a straight line from the beam to the seat end
const ropeX = (w: Swing, side: number, y: number): number => { const top = PX + (side < 0 ? w.tl : w.tr), bot = w.sx + side * w.hw; return top + ((bot - top) * (y - PY)) / (w.sy - PY); };
// the top half of an ellipse, from the left end, over the top, to the right end
const archTop = (cx: number, cy: number, rx: number, ry: number, n = 24): P[] => Array.from({ length: n }, (_, i) => { const a = Math.PI + (Math.PI * i) / (n - 1); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as P; });

const ball = (k: Kit, cx: number, cy: number, r: number) => {
  const { S, L } = k;
  S(ell(cx + 6, cy + r - 2, r * 0.9, r * 0.16), mix(GRASS_D, C.dark, 0.4)); // shadow on the grass
  S(ell(cx, cy, r, r, 0, 30), C.white); // cream half
  S(archTop(cx, cy, r, r), C.tomato); // red half
  L([[cx - r, cy], [cx + r, cy]], 1.8);
  L(ell(cx, cy, r, r, 0, 30).concat([[cx + r, cy]]), 2.2);
  S(ell(cx - r * 0.42, cy - r * 0.42, r * 0.17, r * 0.12, -0.6, 12), mix(C.tomato, C.white, 0.65));
};

const tree = (k: Kit, cx: number, cy: number, rx: number, ry: number, base: number) => {
  const { S, L } = k;
  S(limb([[cx, cy + ry * 0.5], [cx, base]], [11, 8]), C.hairA);
  S(ell(cx, cy, rx, ry, 0, 30), TREE);
  S(ell(cx - rx * 0.3, cy - ry * 0.28, rx * 0.5, ry * 0.42, 0, 20), TREE_L);
  L(ell(cx, cy, rx, ry, 0, 30).slice(14, 28), 2);
};

const gate = (k: Kit) => {
  const { S, L } = k, x0 = 470, x1 = 650;
  S(archTop((x0 + x1) / 2, 500, (x1 - x0) / 2, 46), C.teal);
  S(rect(x0, 500, 14, 240), C.teal); S(rect(x1 - 14, 500, 14, 240), C.teal);
  S(rect(x0, 600, x1 - x0, 10), C.teal); S(rect(x0, 660, x1 - x0, 10), C.teal);
  for (let x = x0 + 30; x < x1 - 20; x += 30) S(rect(x, 506, 6, 234), mix(C.teal, C.white, 0.2));
  L([[x0, 740], [x0, 500]], 2); L([[x1, 740], [x1, 500]], 2); L(archTop((x0 + x1) / 2, 500, (x1 - x0) / 2, 46), 2);
};

// a bench in the foreground: one seat, a back rest on two uprights, two legs standing on the grass
const bench = (k: Kit) => {
  const { S, box } = k;
  S(rect(846, 834, 16, 70), WOOD); S(rect(990, 834, 16, 70), WOOD); // legs
  S(rect(836, 748, 14, 66), WOOD); S(rect(1000, 748, 14, 66), WOOD); // back uprights
  S(rect(830, 748, 190, 22), SEAT); box([[830, 748], [1020, 748], [1020, 770], [830, 770]], 1.8); // back rest
  S(rect(830, 812, 190, 22), SEAT); box([[830, 812], [1020, 812], [1020, 834], [830, 834]], 1.8); // seat
};

// a lamp post standing on the grass behind the bench, with a soft glow and a small lamp head
const lamp = (k: Kit, x: number) => {
  const { S } = k;
  S(ell(x, 452, 72, 66), mix(SKY_DUSK, C.moon, 0.55)); // outer glow
  S(ell(x, 452, 46, 42), mix(C.moon, C.white, 0.4)); // inner glow
  S(rect(x - 4, 470, 8, 272), C.dark); // pole, standing on the grass
  S(sm([[x - 16, 474], [x + 16, 474], [x + 11, 456], [x - 11, 456]]), C.dark); // small lamp head
  S(ell(x, 468, 7, 5, 0, 12), C.moon);
};

// the swing set: A-frame legs, top bar, two ropes, and the wooden seat when it is hanging
const swingSet = (k: Kit, w: Swing, seat: boolean) => {
  const { S, L } = k;
  [-1, 1].forEach((s) => { S(limb([[PX + s * 118, PY], [PX + s * 172, 884]], [8, 6]), WOOD); L([[PX + s * 118, PY], [PX + s * 172, 884]], 1.6); });
  S(rect(PX - 140, PY - 15, 280, 30), WOOD); L([[PX - 140, PY - 15], [PX + 140, PY - 15]], 1.8);
  [-1, 1].forEach((s) => { const top = PX + (s < 0 ? w.tl : w.tr), bot = w.sx + s * w.hw; L([[top, PY], [bot, w.sy]], 1.6); L([[top + 7, PY], [bot + 7, w.sy]], 1.6); });
  if (seat) { S(rect(w.sx - w.hw, w.sy - 10, 2 * w.hw, 22), SEAT); L([[w.sx - w.hw, w.sy - 10], [w.sx + w.hw, w.sy - 10]], 1.8); }
};

export const parkScene = film("Time to leave the park", ["refuse", "more", "ball", "hand", "home"], (k: Kit, st) => {
  const { S, L, D } = k;
  const swing = st === "more" ? HIGH : REST;
  const close = st === "hand" || st === "home"; // the parent and child walk together, 40 px right
  const kid = { x: close ? 380 : 300, y: 520, outfit: KID };
  const mum = { x: st === "ball" ? 680 : close ? 740 : 640, y: 300, look: -1 as const, legs: "stand" as const };
  const sky = st === "home" ? SKY_DUSK : SKY;

  // ── the sky, the grass and the things further off ──
  S(rect(-10, -10, W + 20, 760), sky);
  for (let i = 0; i < 6; i++) D([60 + i * 170, 96 + (i % 3) * 44], [236 + i * 170, 88 + (i % 3) * 44], 24, mix(sky, C.white, 0.5));
  S(ell(120, 150, 54, 54), st === "home" ? mix(C.mustard, C.tomato, 0.3) : C.mustard); // low sun
  k.floor(740, GRASS, GRASS_D);
  tree(k, 100, 450, 100, 120, 748);
  tree(k, 975, 420, 104, 124, 748);
  [[40, 712, 120, 46], [330, 716, 140, 40], [720, 718, 130, 40], [1010, 712, 120, 46]].forEach(([x, y, rx, ry]) => S(ell(x, y, rx, ry, 0, 26), mix(TREE, GRASS, 0.35)));
  gate(k);
  if (st === "home") lamp(k, 900);

  // ── shadows on the grass ──
  k.shadow(PX + 30, 900, 330, C.leaf);
  k.shadow(mum.x + 10, 898, 230, C.leaf);
  if (st === "ball") k.shadow(282, 904, 200, C.leaf);
  if (close) k.shadow(kid.x + 10, 904, 200, C.leaf);

  // ── the swing, and the ball lying in the grass ──
  swingSet(k, swing, st !== "ball");
  if (st === "refuse" || st === "more" || st === "ball") ball(k, BALL[0], BALL[1], BALL[2]);
  bench(k); // foreground, right of the parent

  // ── the child ──
  if (st === "refuse") {
    const me = { x: REST.sx, y: 520, mood: "cross" as const, legs: "sit" as const, outfit: KID };
    k.child(me); k.foldedArms(me); k.childHead(REST.sx, 520, "cross");
    L([[REST.sx + 92, 462], [REST.sx + 112, 448]], 3); L([[REST.sx + 98, 484], [REST.sx + 122, 482]], 3); L([[REST.sx + 80, 444], [REST.sx + 88, 424]], 3);
  }
  if (st === "more") {
    const y = 430, hy = 450; // the child is higher: face at 430, hands on the ropes at about face height
    k.child({ x: HIGH.sx, y, mood: "happy", legs: "sit", outfit: KID,
      left: { to: [ropeX(HIGH, -1, hy), hy], hand: "fist", elbow: "down" }, right: { to: [ropeX(HIGH, 1, hy), hy], hand: "fist", elbow: "down" } });
  }
  if (st === "ball") k.child({ x: 270, y: 520, mood: "oh", legs: "stand", outfit: KID, left: { to: [190, 520], hand: "open" }, right: { to: [350, 520], hand: "open" } });
  if (close) {
    k.child({ ...kid, mood: "happy", legs: "stand", right: { to: [526, 584], hand: "grip" } });
    if (st === "hand") { ball(k, kid.x - 90, 716, 58); k.childArm({ ...kid, mood: "happy" }, -1, { to: [kid.x - 66, 672], hand: "fist", elbow: "in" }); }
    else { ball(k, kid.x - 94, 712, 58); k.childArm({ ...kid, mood: "happy" }, -1, { to: [kid.x - 70, 678], hand: "fist", elbow: "out" }); }
  }

  // ── the parent ──
  if (st === "refuse") k.parent({ ...mum, mood: "smile", left: { to: [430, 560], hand: "open" }, right: { to: [712, 600], hand: "rest" } });
  if (st === "more") k.parent({ ...mum, mood: "smile", left: { to: [520, 290], hand: "point", elbow: "down" }, right: { to: [716, 575], hand: "rest" } });
  if (st === "ball") k.parent({ ...mum, mood: "smile", left: { to: [482, 568], hand: "point" }, right: { to: [752, 600], hand: "rest" } });
  if (close) k.parent({ ...mum, mood: "happy", left: { to: [560, 575], hand: "flat" }, right: { to: [752, 600], hand: "rest" } });
});
