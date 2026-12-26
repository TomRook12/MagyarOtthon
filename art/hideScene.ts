// HIDE · "Hide and seek" (scene data: final/playing.mjs). Characters come from cast.ts.
import { ell, film, limb, mix, PAL as C, rect, sm, TEE, type Kit } from "./cast";
import type { P } from "./core";

const KID = { ...TEE, shoes: C.dark };
const GREY = mix(C.white, C.dark, 0.5);
const LT = mix(C.teal, C.tile, 0.45);   // lighter teal sofa
const LT2 = mix(C.teal, C.tile, 0.3);
const CHILD_X = 375, PARENT_X = 600, CAT_X = 510, CAT_BASE = 898;

export const hideScene = film("Hide and seek", ["behind", "cat", "found", "swap", "happy"], (k: Kit, st) => {
  const { S, L, box } = k;
  const hiding = st === "behind" || st === "cat";

  // ── the room ──
  k.wall();
  k.floor(740);
  S(sm([[560, 752], [760, 744], [820, 792], [640, 806]]), mix(C.floor, C.white, 0.5)); // daylight on the floor
  k.rug(560, 930, 640, 130, C.tile);

  // a sofa in the foreground: back from y 520, seat cushions near y 690, short legs to y 900
  const sofa = () => {
    S(sm([[712, 520], [1062, 520], [1075, 540], [1075, 700], [700, 700], [700, 540]]), LT); // back
    S(rect(700, 690, 375, 182), LT);                                                       // body
    S(sm([[700, 600], [732, 596], [748, 616], [748, 880], [700, 880]]), LT2);               // the one rounded armrest
    S(sm([[752, 680], [892, 680], [898, 700], [898, 784], [752, 784]]), mix(LT, C.white, 0.14));
    S(sm([[904, 680], [1046, 680], [1054, 700], [1054, 784], [904, 784]]), mix(LT, C.white, 0.14));
    S(rect(712, 872, 22, 28), C.dark); S(rect(1036, 872, 22, 28), C.dark);
    L(sm([[700, 700], [700, 540], [712, 520], [1062, 520], [1075, 540], [1075, 700]], false), 1.8);
    L(sm([[700, 600], [732, 596], [748, 616], [748, 690]], false), 1.6);
    L(sm([[752, 680], [892, 680], [898, 700], [898, 784], [752, 784], [746, 700]]), 1.5);
    L(sm([[904, 680], [1046, 680], [1054, 700], [1054, 784], [904, 784], [900, 700]]), 1.5);
    box([[700, 690], [1075, 690], [1075, 872], [700, 872]], 1.6, false);
  };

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

  // the sock: one big striped sock, poking out below the curtain hem (lifted: toe at y 959)
  const sock = () => {
    const o: P[] = sm([[290, 817], [354, 815], [358, 865], [400, 885], [452, 899], [484, 923], [482, 951], [436, 959], [330, 955], [298, 931], [288, 885]]);
    S(o, C.tomato);
    k.clip(o, () => [330, 380, 430].forEach((x) => S(rect(x, 800, 14, 170), C.white)));
    L([...o, o[0]], 2);
  };

  // the curtain: hangs straight, its rail as wide as the curtain, hem level at y 865
  const curtain = () => {
    if (hiding) {
      S(rect(16, 24, 372, 841), C.mustard);
      S(rect(236, 40, 16, 820), mix(C.mustard, C.dark, 0.14));
      L([[128, 40], [128, 840]], 1.6); L([[300, 40], [300, 840]], 1.6);
      box([[16, 24], [388, 24], [388, 865], [16, 865]], 1.8);
      S(rect(16, 14, 372, 14), C.dark);
    } else {
      S(rect(16, 24, 134, 841), C.mustard);
      S(rect(16, 418, 134, 24), mix(C.mustard, C.dark, 0.2));
      L([[80, 40], [80, 840]], 1.6);
      box([[16, 24], [150, 24], [150, 865], [16, 865]], 1.8);
      S(rect(16, 14, 134, 14), C.dark);
    }
  };

  // ── painting order: a parent peeking over the sofa is drawn BEFORE the sofa ──
  const peek = { x: 930, y: 350, look: -1 as const };
  if (st === "swap") k.parent({ ...peek, mood: "smile", legs: "none" });
  sofa();
  if (hiding) sock();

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

  curtain();
  if (hiding) k.hand([372, 640], Math.PI / 2, "grip", 0.85, 1); // holding the curtain
  if (st === "happy") cat(900, 682, false, true); // on the sofa seat
  else cat(st === "cat" ? 556 : CAT_X, st === "cat" ? 922 : CAT_BASE, st === "cat", false);
  if (st === "swap") {
    k.hand([858, 506], Math.PI, "grip", 1, -1); k.hand([1002, 506], Math.PI, "grip", 1, 1); // only the fingers come over the back
  }
});
