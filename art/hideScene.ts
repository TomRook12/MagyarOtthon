// HIDE · "Hide and seek" (scene data: final/playing.mjs). Characters come from cast.ts.
import { ell, film, limb, mix, PAL as C, sm, TEE, type Kit } from "./cast";
import { sofa, sockFoot, curtain } from "./props";

const KID = { ...TEE, shoes: C.dark };
const GREY = mix(C.white, C.dark, 0.5);
const CHILD_X = 375, PARENT_X = 600, CAT_X = 510, CAT_BASE = 898;

export const hideScene = film("Hide and seek", ["behind", "cat", "found", "swap", "happy"], (k: Kit, st) => {
  const { S, L } = k;
  const hiding = st === "behind" || st === "cat";

  // ── the room ──
  k.wall();
  k.floor(740);
  S(sm([[560, 752], [760, 744], [820, 792], [640, 806]]), mix(C.floor, C.white, 0.5)); // daylight on the floor
  k.rug(560, 930, 640, 130, C.tile);

  // the cat: one clean grey body; the head is drawn over the body, so its outline is hidden
  const cat = (cx: number, base: number, sniff: boolean, tailUp: boolean) => {
    const hx = cx + (sniff ? -44 : 4), hy = sniff ? base - 6 : base - 124;
    const nx = sniff ? hx - 26 : hx, ny = sniff ? hy + 12 : hy + 10; // nose: pokes out at the left when sniffing
    S(limb(tailUp ? [[cx + 34, base - 30], [cx + 84, base - 40], [cx + 92, base - 112]] : [[cx + 40, base - 16], [cx + 92, base - 12], [cx + 120, base - 26]], [9, 8, 7]), GREY);
    const by = sniff ? base - 40 : base - 62, bw = sniff ? 74 : 52, bh = sniff ? 46 : 60; // crouched when it sniffs
    S(ell(cx + (sniff ? 12 : 0), by, bw, bh), GREY); L(ell(cx + (sniff ? 12 : 0), by, bw, bh, 0, 22), 1.8);
    S(sm([[hx - 30, hy - 14], [hx - 28, hy - 50], [hx - 6, hy - 28]]), GREY); S(sm([[hx + 30, hy - 14], [hx + 28, hy - 50], [hx + 6, hy - 28]]), GREY);
    S(ell(hx, hy, 36, 33), GREY);
    L(ell(hx, hy, 36, 33, 0, 20), 1.8);
    const e = sniff ? 9 : 0; S(ell(hx - 13 - e, hy - 2, 4, 5), C.dark); S(ell(hx + 13 - e, hy - 2, 4, 5), C.dark);
    S(ell(nx, ny, 4, 3), C.pink);
  };

  // ── painting order: a parent peeking over the sofa is drawn BEFORE the sofa ──
  const peek = { x: 930, y: 350, look: -1 as const };
  if (st === "swap") k.parent({ ...peek, mood: "smile", legs: { hiddenBy: "the sofa" } });
  sofa(k);
  if (hiding) sockFoot(k);

  if (st === "behind") {
    k.parent({ x: PARENT_X, y: 300, look: -1, mood: "unsure", legs: "stand", left: { to: [520, 600], hand: "fist" }, right: { to: [688, 600], hand: "fist" } });
    k.childHead(CHILD_X + 6, 520, "smile"); // only the head leans out
  }
  if (st === "cat") {
    k.parent({ x: PARENT_X, y: 300, look: -1, mood: "smile", legs: "stand", left: { to: [520, 600], hand: "fist" }, right: { to: [700, 640], hand: "rest" } });
    k.childHead(CHILD_X + 6, 520, "smile"); // only the head leans out
  }
  if (st === "found") {
    k.parent({ x: 670, y: 300, look: -1, mood: "happy", legs: "stand", left: { to: [500, 600], hand: "open", elbow: "down" }, right: { to: [758, 600], hand: "fist" } });
    k.child({ x: CHILD_X, y: 520, mood: "happy", outfit: KID, legs: "stand", left: { to: [CHILD_X - 82, 516], hand: "open", elbow: "out" }, right: { to: [CHILD_X + 82, 516], hand: "open", elbow: "out" } });
  }
  if (st === "swap") {
    k.child({ x: CHILD_X, y: 520, mood: "hidden", outfit: KID, legs: "stand", armsFirst: true, left: { to: [CHILD_X - 48, 548], hand: "flat" }, right: { to: [CHILD_X + 48, 548], hand: "flat" } });
  }
  if (st === "happy") {
    const dad = { x: 604, y: 300, look: -1 as const };
    k.parent({ ...dad, mood: "happy", legs: "stand", right: { to: [760, 280], hand: "open" } });
    k.child({ x: 372, y: 520, mood: "happy", outfit: KID, legs: "stand", left: { to: [290, 516], hand: "open" }, right: { to: [446, 735], hand: "rest" } });
    k.parentArm(dad, -1, { to: [456, 594], hand: "flat", elbow: "down" }); // hand on the child's near shoulder, in front
  }

  curtain(k, hiding);
  if (hiding) k.hand([372, 640], Math.PI / 2, "grip", 0.85, 1); // holding the curtain
  if (st === "happy") cat(900, 682, false, true); // on the sofa seat
  else cat(st === "cat" ? 556 : CAT_X, st === "cat" ? 922 : CAT_BASE, st === "cat", false);
  if (st === "swap") {
    k.hand([858, 506], Math.PI, "grip", 1, -1); k.hand([1002, 506], Math.PI, "grip", 1, 1); // only the fingers come over the back
  }
});
