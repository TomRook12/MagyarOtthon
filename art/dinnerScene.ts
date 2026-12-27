// DINNER · "Dinner's ready" (Mealtimes). Characters come from cast.ts. Evening kitchen, lamp on, night outside.
import { ell, film, mix, PAL as C, rect, sm, TEE, type Kit } from "./cast";
import type { P } from "./core";

const WOOD = mix(C.hairA, C.floorD, 0.45);
const WOOD_D = mix(WOOD, C.dark, 0.35);
const TOP = mix(C.floor, C.white, 0.45);
const SOUP = mix(C.red, C.dark, 0.1);
const SPOON = mix(C.shade, C.dark, 0.22);
const STEAM = C.white;
const CX = 350, CY = 430; // the child's seat at the table (face centre); the chair is under them

export const dinnerScene = film("Dinner's ready", ["refuse", "seated", "taste", "empty"], (k: Kit, st) => {
  const { S, L, D } = k;
  const sat = st !== "refuse";
  const mum = { x: 640, y: 300, look: 1 as const, legs: "stand" as const }; // stands behind the table; the legs show under it
  const KID = { ...TEE, shoes: C.tomato };

  // ── the room: evening, lamp on over the table, night in the window ─────────────
  k.wall(mix(C.board, C.mustard, 0.12));
  k.window(60, 50, "night");
  S(ell(470, 250, 130, 90), mix(C.board, C.white, 0.55));
  L([[470, 0], [470, 186]], 1.8);
  S(sm([[452, 186], [488, 186], [524, 238], [416, 238]], true, 5), C.mustard);
  L([[452, 186], [416, 238], [524, 238], [488, 186]], 2);
  S(ell(470, 244, 14, 8), C.white);
  k.floor(740);
  S(ell(596, 904, 384, 14), mix(C.floorD, C.dark, 0.35));

  // ── chair: the child's, pulled out at the table, behind it ───────────────────
  S(rect(292, 340, 14, 290), WOOD); S(rect(394, 340, 14, 290), WOOD);
  S(sm([[284, 336], [416, 332], [418, 372], [286, 376]]), WOOD); L([[284, 336], [416, 332]], 1.8);
  S(rect(292, 420, 116, 12), WOOD);
  k.seat(CX, 690, 156, 884, WOOD); // wider than the child's legs, so both show under the table

  // ── the child: standing apart at the left (refuse), or seated at the table ─
  if (!sat) {
    const x = 122; // clear of the table's left end
    k.shadow(x + 12, 904, 200, C.teal);
    k.child({ x, y: 520, mood: "cross", outfit: KID });
    k.foldedArms({ x, y: 520, mood: "cross", outfit: KID });
    k.childHead(x, 520, "cross");
    L([[x + 92, 462], [x + 112, 448]], 3); L([[x + 98, 484], [x + 122, 482]], 3); L([[x + 80, 444], [x + 88, 424]], 3);
  } else {
    k.child({ x: CX, y: CY, mood: st === "seated" ? "oh" : "smile", outfit: KID, legs: "sit" });
  }

  // ── the parent, behind the table: drawn first, so the table covers the hips ──
  k.parent({ ...mum, mood: st === "empty" || st === "taste" ? "happy" : "smile" });

  // ── the table: one flat slab on two legs, standing in the foreground ───────
  S(rect(908, 700, 34, 202), WOOD_D); S(rect(230, 700, 34, 202), WOOD_D);
  L([[230, 700], [230, 902]], 1.6); L([[264, 700], [264, 902]], 1.6);
  L([[908, 700], [908, 902]], 1.6); L([[942, 700], [942, 902]], 1.6);
  S(rect(222, 650, 740, 52), WOOD); L([[222, 650], [962, 650]], 2);
  D([300, 670], [440, 670], 8, WOOD_D); D([600, 684], [800, 684], 8, WOOD_D);
  S(rect(210, 616, 760, 38), TOP);
  L([[210, 616], [970, 616]], 2.1); L([[210, 654], [970, 654]], 2.1);
  L([[210, 616], [210, 654]], 2.1); L([[970, 616], [970, 654]], 2.1);
  D([300, 632], [560, 632], 7, mix(TOP, C.dark, 0.2));

  // ── things on the table, and in hands (after the table) ──────────────────
  const spoon = (B: P, T: P, rx: number, ry: number) => {
    const dx = T[0] - B[0], dy = T[1] - B[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux, rot = Math.atan2(uy, ux);
    const h0: P = [B[0] + ux * rx * 0.7, B[1] + uy * rx * 0.7];
    S(sm([[h0[0] + nx * 4, h0[1] + ny * 4], [T[0] + nx * 6, T[1] + ny * 6], [T[0] - nx * 6, T[1] - ny * 6], [h0[0] - nx * 4, h0[1] - ny * 4]]), SPOON);
    S(ell(B[0], B[1], rx, ry, rot, 22), SPOON); L(ell(B[0], B[1], rx, ry, rot, 22), 1.5);
  };
  const bowl = () => { // the soup, on the table
    S(sm([[492, 566], [512, 604], [560, 626], [660, 626], [708, 604], [728, 566]]), C.white);
    S(sm([[630, 584], [708, 604], [728, 566], [712, 614], [660, 626]]), C.shade);
    L(sm([[492, 566], [512, 604], [560, 626], [660, 626], [708, 604], [728, 566]], false), 2.2);
    S(ell(610, 566, 118, 26), C.white); L(ell(610, 566, 118, 26, 0, 28), 2.2);
    S(ell(610, 566, 104, 19), SOUP);
    S(ell(592, 560, 34, 5), mix(SOUP, C.white, 0.3));
    [572, 610, 648].forEach((x, i) => L(sm([[x, 528 - i * 4], [x - 14, 506], [x + 10, 486], [x - 6, 462]], false), 2.6, STEAM)); // pale steam
  };
  const upturned = (x: number, y: number) => { // the empty bowl, upside down over the head
    const w = 90;
    S(sm([[x - w, y], [x - w + 6, y - 36], [x - 56, y - 74], [x, y - 90], [x + 56, y - 74], [x + w - 6, y - 36], [x + w, y]]), C.white);
    S(sm([[x + 30, y - 76], [x + 56, y - 74], [x + w - 6, y - 36], [x + w, y], [x + 50, y - 6]]), C.shade);
    L(sm([[x - w, y], [x - w + 6, y - 36], [x - 56, y - 74], [x, y - 90], [x + 56, y - 74], [x + w - 6, y - 36], [x + w, y]], false), 2.2);
    S(ell(x, y - 92, 26, 7), C.shade); L(ell(x, y - 92, 26, 7, 0, 18), 1.6);
    L([[x - w, y], [x + w, y]], 2.2);
  };

  if (st === "refuse") {
    spoon([910, 634], [770, 638], 24, 15);
    bowl();
    k.parentArm(mum, -1, { to: [452, 470], hand: "open", elbow: "down" });  // stretched towards the chair
    k.parentArm(mum, 1, { to: [790, 606], hand: "rest", elbow: "down" });   // wrist on the table
  } else if (st === "seated") {
    k.foldedArms({ x: CX, y: CY, mood: "oh" });
    k.parentArm(mum, -1, { to: [470, 540], hand: "open", elbow: "down" }); // stretched towards the bowl, palm above the rim
    k.parentArm(mum, 1, { to: [790, 606], hand: "rest", elbow: "down" });  // wrist on the table
    bowl();
    spoon([910, 634], [770, 638], 24, 15);
  } else if (st === "taste") {
    k.parentArm(mum, -1, { to: [470, 606], hand: "rest", elbow: "down" });
    k.parentArm(mum, 1, { to: [790, 606], hand: "rest", elbow: "down" });
    bowl();
    spoon([356, 492], [452, 520], 24, 17); // the spoonful, its bowl at the lower lip, mouth clear above it
    k.childArm({ x: CX, y: CY, mood: "smile" }, 1, { to: [440, 500], hand: "fist", elbow: "out" });
    k.childArm({ x: CX, y: CY, mood: "smile" }, -1, { to: [270, 600], hand: "rest" });
  } else {
    spoon([910, 634], [770, 638], 24, 15);
    upturned(CX, 398);
    k.childArm({ x: CX, y: CY, mood: "happy" }, -1, { to: [262, 420], hand: "fist", elbow: "out" });
    k.childArm({ x: CX, y: CY, mood: "happy" }, 1, { to: [438, 420], hand: "fist", elbow: "out" });
    k.parentArm(mum, -1, { to: [480, 606], hand: "rest", elbow: "down" }); // both wrists on the table
    k.parentArm(mum, 1, { to: [790, 606], hand: "rest", elbow: "down" });
  }
});
