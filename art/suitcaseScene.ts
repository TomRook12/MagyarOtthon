// SUITCASE · "Four suitcases and a teddy" (6.4 Planning a trip). Characters come from cast.ts. One bed, one suitcase, too many things.
import { film, mix, PAL as C, sm, TEE, type Kit } from "./cast";
import { bed, duck, foldedTee, suitcaseBack, suitcaseFront, suitcaseLid, teddy } from "./props";

const KID = { ...TEE, shoes: C.tomato };

export const suitcaseScene = film("Packing the suitcase", ["packing", "stuck", "teddy"], (k: Kit, st) => {
  const mum = { x: 560, y: 260 }, kid = { x: 190, y: 520 }, X = 420, Y = 702, W = 400;

  k.wall(mix(C.board, C.mustard, 0.2)); k.window(110, 60, "day", C.tile); k.floor(740);
  k.parent({ ...mum, look: -1, mood: st === "packing" ? "smile" : st === "stuck" ? "unsure" : "surprised", legs: "stand" });
  bed(k, "made", 700, 1050, 900);

  // ── the suitcase ──
  if (st === "stuck") { suitcaseFront(k, X, Y, W); suitcaseLid(k, X, Y, W); }
  else {
    suitcaseBack(k, X, Y, W);
    if (st === "packing") { foldedTee(k, 520, 640, 0.6); k.S(sm([[600, 640], [612, 592], [670, 584], [694, 640]]), C.tile); }
    else { teddy(k, 640, 690, 1.15); k.S(sm([[470, 640], [480, 600], [540, 594], [556, 640]]), C.tile); }
    suitcaseFront(k, X, Y, W);
  }

  // ── the arms, and the child ──
  if (st === "stuck") { k.parentArm(mum, 1, { to: [690, 552], hand: "flat", elbow: "out" }); k.parentArm(mum, -1, { to: [478, 578], hand: "flat", elbow: "out" }); }
  else if (st === "packing") { k.parentArm(mum, 1, { to: [742, 560], hand: "open", elbow: "out" }); k.parentArm(mum, -1, { to: [462, 590], hand: "rest", elbow: "out" }); }
  else { k.parentArm(mum, 1, { to: [772, 470], hand: "open", elbow: "down" }); k.parentArm(mum, -1, { to: [452, 480], hand: "open", elbow: "down" }); }
  k.shadow(200, 904, 200, C.floorD);
  k.child({ ...kid, mood: st === "stuck" ? "oh" : st === "teddy" ? "happy" : "smile", legs: "stand", outfit: KID, left: { to: [124, 722], hand: "rest" }, right: st === "packing" ? { to: [296, 596], hand: "open", elbow: "down", turn: 40 } : st === "teddy" ? { to: [312, 580], hand: "point", elbow: "down" } : { to: [262, 722], hand: "rest" } });
  if (st === "packing") duck(k, 322, 540);
});
