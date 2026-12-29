// PARK · "Time to leave the park" (data: ../final/park.mjs). Characters come from cast.ts.
import { ell, film, mix, PAL as C, rect, TEE, W, type Kit } from "./cast";
import { SKY_DUSK, GRASS, TREE, PX, REST, HIGH, ropeX, ball, tree, gate, bench, lamp, swingSet, crossMarks, GRASS_D } from "./props";

const SKY = mix(C.board, C.mustard, 0.3);
const KID = { ...TEE, shoes: C.tomato }; // the child always has shoes on
const BALL: [number, number, number] = [482, 884, 66]; // x, y, radius

export const parkScene = film("Time to leave the park", ["refuse", "more", "ball", "hand", "home"], (k: Kit, st) => {
  const { S, D } = k;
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
    const me = { x: REST.sx, y: 520, legs: "sit" as const, outfit: KID };
    k.crossChild(me);
    crossMarks(k, REST.sx, 520);
  }
  if (st === "more") {
    const y = 430, hy = 450; // the child is higher: face at 430, hands on the ropes at about face height
    k.child({ x: HIGH.sx, y, mood: "happy", legs: "sit", outfit: KID,
      left: { to: [ropeX(HIGH, -1, hy), hy], hand: "fist", elbow: "down" }, right: { to: [ropeX(HIGH, 1, hy), hy], hand: "fist", elbow: "down" } });
  }
  if (st === "ball") k.child({ x: 270, y: 520, mood: "oh", legs: "stand", outfit: KID, left: { to: [190, 520], hand: "open" }, right: { to: [350, 520], hand: "open" } });
  if (close) {
    k.child({ ...kid, mood: "happy", legs: "stand", right: { to: [510, 618], hand: "rest", elbow: "down" } });
    if (st === "hand") { ball(k, kid.x - 90, 716, 58); k.childArm(kid, -1, { to: [kid.x - 66, 672], hand: "fist", elbow: "in" }); }
    else { ball(k, kid.x - 94, 712, 58); k.childArm(kid, -1, { to: [kid.x - 70, 678], hand: "fist", elbow: "out" }); }
  }

  // ── the parent ──
  if (st === "refuse") k.parent({ ...mum, mood: "smile", left: { to: [430, 560], hand: "open" }, right: { to: [712, 600], hand: "rest" } });
  if (st === "more") k.parent({ ...mum, mood: "smile", left: { to: [520, 290], hand: "point", elbow: "down" }, right: { to: [716, 575], hand: "rest" } });
  if (st === "ball") k.parent({ ...mum, mood: "smile", left: { to: [482, 568], hand: "point" }, right: { to: [752, 600], hand: "rest" } });
  if (close) k.parent({ ...mum, mood: "happy", left: { to: [552, 582], hand: "fist" }, right: { to: [752, 600], hand: "rest" } });
});
