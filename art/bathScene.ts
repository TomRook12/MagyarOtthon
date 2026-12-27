// BATH · "Getting into the bath" (docs/specs/say-it-tonight-bath.md). Characters come from cast.ts.
import { ell, film, mix, PAL as C, rect, W, type Kit } from "./cast";
import { shelf, shampoo, shampooPouring, soaps, towel, bathMat, foam, duck, tub, tap, clothesHeap, crossMarks } from "./props";

export const bathScene = film("Bath time", ["refuse", "curious", "eyes", "shampoo", "in"], (k: Kit, st) => {
  const { S, L } = k, inBath = st === "shampoo" || st === "in";
  // ── the room ───────────────────────────────────────────────────────────
  k.wall();
  S(rect(-10, 420, W + 20, 320), C.tile);
  for (let i = 0; i < 12; i++) S(rect(8 + ((i * 367) % 1040), 452 + ((i * 3) % 4) * 72, 66, 62), i % 2 ? mix(C.tile, C.white, 0.28) : C.tileD);
  for (let y = 448; y < 740; y += 72) L([[-10, y], [W + 10, y + 1]], 1.1, mix(C.tile, C.white, 0.65));
  for (let x = 4; x < W; x += 74) L([[x, 446], [x + 1, 738]], 1.1, mix(C.tile, C.white, 0.65));
  S(rect(-10, 412, W + 20, 22), C.white); L([[-10, 434], [W + 10, 434]], 1.8);
  k.floor(740);
  k.window(70, 70, "night"); // it is already evening
  // shelf
  shelf(k);
  if (st !== "shampoo") shampoo(k);
  soaps(k);
  // towel on its hook
  towel(k);
  // mat
  bathMat(k);

  // ── the parent, kneeling behind the tub; arms come later, in front of the foam
  const mum = { x: 777, y: 336, look: -1 as const, legs: { hiddenBy: "the bath" } };
  k.parent(mum);
  // ── bubbles and the duck; the child when in ────────────────────────────
  foam(k, [[508, 578, 26], [546, 566, 30], [700, 568, 30], [744, 560, 30], [796, 574, 28], [838, 566, 30], [884, 572, 28], [926, 576, 26], [962, 584, 20]]);
  if (inBath) {
    const kx = 574;
    if (st === "in") k.parentArm(mum, -1, { to: [690, 584], hand: "rest" }); // behind the child
    k.childArm({ x: kx, y: 484 }, -1, { to: [kx - 108, 500], hand: "open" });
    k.childHead(kx, 484, st === "in" ? "happy" : "oh");
    if (st === "in") foam(k, [[kx - 30, 414, 22], [kx + 24, 410, 24], [kx - 4, 394, 26], [kx + 6, 370, 15]]);
    foam(k, [[kx - 74, 580, 28], [kx - 30, 574, 32], [kx + 18, 578, 30], [kx + 60, 574, 32]]);
    [[500, 360, 24], [474, 268, 17], [560, 292, 14], [640, 214, 20]].forEach(([x, y, r]) => { L(ell(x, y, r, r, 0, 16).concat([[x + r, y]]), 1.7, C.teal); L([[x - r * 0.5, y - r * 0.2], [x - r * 0.2, y - r * 0.55]], 1.6, C.white); });
    duck(k, 782, 562);
  } else { foam(k, [[590, 572, 30], [634, 578, 28], [668, 572, 24]]); duck(k, 540, 550); }
  foam(k, [[522, 590, 20], [566, 594, 22], [692, 594, 22], [776, 594, 22], [822, 594, 20], [866, 594, 22], [946, 596, 18]]);

  // ── the tub in front ───────────────────────────────────────────────────
  tub(k);
  // the parent's arms: one hand always rests on the rim
  k.parentArm(mum, 1, { to: [876, 584], hand: "grip", turn: 30 });
  if (st === "shampoo") {
    shampooPouring(k, 640, 316);
    k.parentArm(mum, -1, { to: [672, 344], hand: "fist", elbow: "down" });
  } else if (!inBath) k.parentArm(mum, -1, { to: [590, 438], hand: "open", elbow: "down" });
  // tap
  tap(k);


  // ── the child on the mat, or the clothes left behind ───────────────────
  if (!inBath) {
    const x = st === "curious" ? 384 : 236, me = { x, y: 520 };
    k.shadow(x + 12, 904, 200, C.teal);
    if (st === "refuse") { k.crossChild({ ...me, legs: "stand" }); crossMarks(k, x, 520); }
    if (st === "curious") k.child({ ...me, legs: "stand", mood: "oh", left: { to: [x - 74, 728], hand: "rest" }, right: { to: [x + 106, 612], hand: "grip", elbow: "down" } });
    if (st === "eyes") k.child({ ...me, legs: "stand", mood: "hidden", armsFirst: true, left: { to: [x - 48, 548], hand: "flat" }, right: { to: [x + 48, 548], hand: "flat" } });
  } else {
    clothesHeap(k);
    [[430, 900], [462, 914], [408, 926]].forEach(([a, b]) => S(ell(a, b, 9, 5), mix(C.tile, C.white, 0.4)));
  }
});
