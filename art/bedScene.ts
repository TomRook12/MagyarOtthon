// BED · "Getting into bed" (track bed-time). Characters come from cast.ts. Round 2: the bed is in the foreground on the right.
import { film, mix, PAL as C, PYJAMAS, rect, sm, type Kit } from "./cast";
import { nightLight, teddyHead, teddy, bed } from "./props";

const DARKWALL = mix(C.board, C.night, 0.45);

export const bedScene = film("Bed time", ["refuse", "bounce", "teddy", "tucked", "asleep"], (k: Kit, st) => {
  const { S, L } = k;
  const dim = st === "asleep";

  // ── the room: wall, floor, window, night light ─────────────────────────
  k.wall(dim ? DARKWALL : C.board);
  k.floor(740, dim ? mix(C.floor, C.night, 0.3) : C.floor, dim ? mix(C.floorD, C.night, 0.3) : C.floorD);
  k.window(800, 214, "night", C.tomato);
  if (dim) S(sm([[810, 486], [1030, 486], [1050, 700], [740, 700]]), mix(DARKWALL, C.moon, 0.45)); // moonlight on the wall above the bed

  // night light on its shelf, top left; no glow when asleep
  nightLight(k, dim ? DARKWALL : null);

  k.rug(340, 872, 640, 170, C.teal);

  // ── the rest of each picture ─────────────────────────────────────────────
  if (st === "refuse") {
    teddy(k, 120, 880, 1); // far left, on the rug, whole
    bed(k, "folded");
    k.parent({ x: 310, y: 300, look: -1, mood: "smile", legs: "stand", left: { to: [236, 600], hand: "fist", elbow: "out" }, right: { to: [548, 352], hand: "point", elbow: "down", turn: 22 } });
    k.shadow(506, 910, 170, C.teal);
    k.crossChild({ x: 500, y: 520, outfit: PYJAMAS, legs: "stand" });
  } else if (st === "bounce") {
    teddy(k, 120, 880, 1);
    bed(k, "folded");
    k.parent({ x: 310, y: 300, look: -1, mood: "happy", legs: "stand", left: { to: [236, 600], hand: "fist", elbow: "out" }, right: { to: [384, 600], hand: "fist", elbow: "out" } });
    k.shadow(780, 704, 130, C.shade); // the child's shadow on the mattress
    k.child({ x: 780, y: 301, mood: "happy", outfit: PYJAMAS, legs: "sit", left: { to: [706, 266], hand: "open" }, right: { to: [854, 266], hand: "open" } });
    [[700, 470, 682, 462], [704, 508, 684, 504], [700, 546, 682, 548]].forEach(([a, b, c, d]) => L([[a, b], [c, d]], 2.4)); // motion lines
  } else if (st === "teddy") {
    bed(k, "folded");
    k.parent({ x: 250, y: 300, look: -1, mood: "smile", legs: "stand", left: { to: [174, 600], hand: "fist", elbow: "out" }, right: { to: [322, 612], hand: "rest", elbow: "out" } });
    const o = { x: 500, y: 520, mood: "smile" as const, outfit: PYJAMAS };
    k.shadow(506, 910, 170, C.teal);
    k.child({ ...o, legs: "stand" });
    teddy(k, 500, 772, 0.62); // held against the chest
    k.childArm(o, -1, { to: [462, 706], hand: "grip" });
    k.childArm(o, 1, { to: [538, 706], hand: "grip" });
  } else if (st === "tucked") {
    const pa = { x: 660, y: 330, look: -1 as const, mood: "smile" as const, legs: { hiddenBy: "the bed; drawn on the next line" } };
    k.parent(pa); // behind the bed: drawn before it, leaning down
    k.clip(rect(-20, 720, 1120, 300), () => k.parent({ ...pa, x: 698, y: 300, legs: "stand" })); // the legs, seen under the bed, clear of its end
    bed(k, "up");
    k.childHead(938, 592, "smile");
    teddyHead(k, 806, 620, 0.85);
    k.parentArm(pa, 1, { to: [735, 602], hand: "grip", elbow: "out" }); // one hand on the blanket, in front
  } else {
    k.parent({ x: 330, y: 300, look: -1, mood: "smile", legs: "stand", left: { to: [262, 610], hand: "rest", elbow: "out" }, right: { to: [398, 610], hand: "rest", elbow: "out" } });
    bed(k, "up");
    k.childHead(938, 592, "asleep");
    teddyHead(k, 806, 620, 0.85);
  }
});
