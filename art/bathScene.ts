// BATH · "Getting into the bath" (docs/specs/say-it-tonight-bath.md). Characters come from cast.ts.
import { ell, film, limb, mix, PAL as C, rect, sm, W, type Kit } from "./cast";
import type { P } from "./core";

export const bathScene = film("Bath time", ["refuse", "curious", "eyes", "shampoo", "in"], (k: Kit, st) => {
  const { S, L, D } = k, inBath = st === "shampoo" || st === "in";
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

  // ── the parent, kneeling behind the tub; arms come later, in front of the foam
  const mum = { x: 777, y: 336, look: -1 as const };
  k.parent(mum);
  // ── bubbles and the duck; the child when in ────────────────────────────
  const bub = (x: number, y: number, r: number) => { S(ell(x, y, r, r * 0.96), C.white); S(ell(x + r * 0.22, y + r * 0.3, r * 0.62, r * 0.5), "#eadfca"); S(ell(x - r * 0.1, y - r * 0.02, r * 0.72, r * 0.68), C.white); L(sm([[x - r * 0.9, y + r * 0.2], [x - r * 0.72, y - r * 0.66], [x, y - r], [x + r * 0.74, y - r * 0.62]], false), 1.5); };
  const foam = (xs: [number, number, number][]) => xs.forEach(([x, y, r]) => bub(x, y, r));
  const duck = (x: number, y: number) => {
    S(sm([[x - 56, y - 8], [x - 30, y - 18], [x + 8, y - 20], [x + 26, y - 30], [x + 48, y - 14], [x + 50, y + 14], [x + 26, y + 32], [x - 22, y + 32], [x - 46, y + 16], [x - 66, y - 24]]), C.mustard);
    S(ell(x + 28, y - 44, 26, 25), C.mustard); S(sm([[x + 48, y - 50], [x + 74, y - 46], [x + 70, y - 36], [x + 50, y - 34]]), C.tomato); S(ell(x + 36, y - 50, 3.6, 4.4), C.dark); S(sm([[x - 28, y - 4], [x + 4, y - 8], [x + 14, y + 6], [x - 6, y + 18], [x - 26, y + 12]]), mix(C.mustard, C.tomato, 0.28));
    L([[x - 66, y - 24], [x - 46, y + 16], [x - 22, y + 32]], 2); L([[x - 66, y - 24], [x - 30, y - 18], [x + 4, y - 22], [x + 2, y - 46], [x + 14, y - 66], [x + 36, y - 69], [x + 52, y - 56]], 2); L([[x + 50, y - 41], [x + 70, y - 42]], 1.3); L([[x - 26, y + 12], [x - 6, y + 18], [x + 14, y + 6]], 1.5);
  };
  foam([[508, 578, 26], [546, 566, 30], [700, 568, 30], [744, 560, 30], [796, 574, 28], [838, 566, 30], [884, 572, 28], [926, 576, 26], [962, 584, 20]]);
  if (inBath) {
    const kx = 574;
    if (st === "in") k.parentArm(mum, -1, { to: [690, 584], hand: "rest" }); // behind the child
    k.childArm({ x: kx, y: 484, mood: "oh" }, -1, { to: [kx - 108, 500], hand: "open" });
    k.childHead(kx, 484, st === "in" ? "happy" : "oh");
    if (st === "in") foam([[kx - 30, 414, 22], [kx + 24, 410, 24], [kx - 4, 394, 26], [kx + 6, 370, 15]]);
    foam([[kx - 74, 580, 28], [kx - 30, 574, 32], [kx + 18, 578, 30], [kx + 60, 574, 32]]);
    [[500, 360, 24], [474, 268, 17], [560, 292, 14], [640, 214, 20]].forEach(([x, y, r]) => { L(ell(x, y, r, r, 0, 16).concat([[x + r, y]]), 1.7, C.teal); L([[x - r * 0.5, y - r * 0.2], [x - r * 0.2, y - r * 0.55]], 1.6, C.white); });
    duck(782, 562);
  } else { foam([[590, 572, 30], [634, 578, 28], [668, 572, 24]]); duck(540, 550); }
  foam([[522, 590, 20], [566, 594, 22], [692, 594, 22], [776, 594, 22], [822, 594, 20], [866, 594, 22], [946, 596, 18]]);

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
  // the parent's arms: one hand always rests on the rim
  k.parentArm(mum, 1, { to: [876, 584], hand: "grip", turn: 30 });
  if (st === "shampoo") {
    const bx = 640, by = 316, B = (x: number, y: number): P => { const a = -2.0; return [bx + x * Math.cos(a) - y * Math.sin(a), by + x * Math.sin(a) + y * Math.cos(a)]; };
    S(sm([B(-26, 44), B(-28, 0), B(-24, -34), B(-10, -46), B(10, -46), B(24, -34), B(28, 0), B(26, 44)]), C.leaf); S([B(-9, -44), B(9, -44), B(9, -62), B(-9, -62)], C.white); S([B(-19, -26), B(19, -26), B(19, 2), B(-19, 2)], C.white);
    L([B(-26, 44), B(-28, 0), B(-24, -34), B(-10, -46)], 2); L([B(10, -46), B(24, -34), B(28, 0), B(26, 44), B(-26, 44)], 2); L([B(-9, -46), B(-9, -62), B(9, -62), B(9, -46)], 1.7);
    const d = B(0, -66); S(sm([[d[0], d[1]], [d[0] + 7, d[1] + 18], [d[0], d[1] + 28], [d[0] - 7, d[1] + 18]]), C.white); L([[d[0] - 8, d[1] + 17], [d[0] - 1, d[1] + 29], [d[0] + 8, d[1] + 17], [d[0], d[1] + 1]], 1.6);
    k.parentArm(mum, -1, { to: [672, 344], hand: "fist", elbow: "down" });
  } else if (!inBath) k.parentArm(mum, -1, { to: [590, 438], hand: "open", elbow: "down" });
  // tap
  S(limb([[1010, 612], [1012, 520], [990, 492], [962, 506]], [10, 9, 9, 9]), C.mustard); S(limb([[1000, 494], [1002, 472]], [5, 5]), C.mustard); S(limb([[982, 470], [1022, 467]], [6.5, 6.5]), C.tomato); L([[1021, 600], [1023, 516], [994, 482], [956, 498]], 1.8); L([[978, 463], [1026, 460]], 1.5);


  // ── the child on the mat, or the clothes left behind ───────────────────
  if (!inBath) {
    const x = st === "curious" ? 384 : 236, me = { x, y: 520 };
    k.shadow(x + 12, 904, 200, C.teal);
    if (st === "refuse") { k.child({ ...me, mood: "cross" }); k.foldedArms({ ...me, mood: "cross" }); k.childHead(x, 520, "cross"); L([[x + 92, 462], [x + 112, 448]], 3); L([[x + 98, 484], [x + 122, 482]], 3); L([[x + 80, 444], [x + 88, 424]], 3); }
    if (st === "curious") k.child({ ...me, mood: "oh", left: { to: [x - 74, 728], hand: "rest" }, right: { to: [x + 106, 612], hand: "grip", elbow: "down" } });
    if (st === "eyes") k.child({ ...me, mood: "hidden", armsFirst: true, left: { to: [x - 48, 548], hand: "flat" }, right: { to: [x + 48, 548], hand: "flat" } });
  } else {
    S(sm([[172, 884], [214, 858], [286, 862], [330, 884], [306, 908], [204, 910]]), C.white); S(sm([[184, 886], [230, 872], [312, 886], [306, 896], [230, 884], [190, 898]]), C.tomato); S(sm([[246, 866], [312, 852], [352, 874], [336, 896], [276, 892]]), C.teal); L([[172, 884], [214, 858], [250, 861]], 1.9); L([[204, 910], [306, 908], [330, 890]], 1.9); L([[250, 864], [312, 852], [352, 874], [336, 896]], 1.9);
    [[430, 900], [462, 914], [408, 926]].forEach(([a, b]) => S(ell(a, b, 9, 5), mix(C.tile, C.white, 0.4)));
  }
});
