// DINNER · "Dinner's ready" (Mealtimes). Characters come from cast.ts. Evening kitchen, lamp on, night outside.
import { ell, film, mix, PAL as C, rect, sm, TEE, type Kit } from "./cast";
import { pendantLamp, spoon, soupBowl, bowlHat, crossMarks } from "./props";

const WOOD = mix(C.hairA, C.floorD, 0.45);
const WOOD_D = mix(WOOD, C.dark, 0.35);
const TOP = mix(C.floor, C.white, 0.45);
const CX = 350, CY = 430; // the child's seat at the table (face centre); the chair is under them

export const dinnerScene = film("Dinner's ready", ["refuse", "seated", "taste", "empty"], (k: Kit, st) => {
  const { S, L, D } = k;
  const sat = st !== "refuse";
  const mum = { x: 640, y: 300, look: 1 as const, legs: "stand" as const }; // stands behind the table; the legs show under it
  const KID = { ...TEE, shoes: C.tomato };

  // ── the room: evening, lamp on over the table, night in the window ─────────────
  k.wall(mix(C.board, C.mustard, 0.12));
  k.window(60, 50, "night");
  pendantLamp(k);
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
    k.crossChild({ x, y: 520, outfit: KID, legs: "stand" });
    crossMarks(k, x, 520);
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

  if (st === "refuse") {
    spoon(k, [910, 634], [770, 638], 24, 15);
    soupBowl(k);
    k.parentArm(mum, -1, { to: [452, 470], hand: "open", elbow: "down" });  // stretched towards the chair
    k.parentArm(mum, 1, { to: [790, 606], hand: "rest", elbow: "down" });   // wrist on the table
  } else if (st === "seated") {
    k.foldedArms({ x: CX, y: CY });
    k.parentArm(mum, -1, { to: [470, 540], hand: "open", elbow: "down" }); // stretched towards the bowl, palm above the rim
    k.parentArm(mum, 1, { to: [790, 606], hand: "rest", elbow: "down" });  // wrist on the table
    soupBowl(k);
    spoon(k, [910, 634], [770, 638], 24, 15);
  } else if (st === "taste") {
    k.parentArm(mum, -1, { to: [470, 606], hand: "rest", elbow: "down" });
    k.parentArm(mum, 1, { to: [790, 606], hand: "rest", elbow: "down" });
    soupBowl(k);
    spoon(k, [356, 492], [452, 520], 24, 17); // the spoonful, its bowl at the lower lip, mouth clear above it
    k.childArm({ x: CX, y: CY }, 1, { to: [440, 500], hand: "fist", elbow: "out" });
    k.childArm({ x: CX, y: CY }, -1, { to: [270, 600], hand: "rest" });
  } else {
    spoon(k, [910, 634], [770, 638], 24, 15);
    bowlHat(k, CX, 398);
    k.childArm({ x: CX, y: CY }, -1, { to: [262, 420], hand: "fist", elbow: "out" });
    k.childArm({ x: CX, y: CY }, 1, { to: [438, 420], hand: "fist", elbow: "out" });
    k.parentArm(mum, -1, { to: [480, 606], hand: "rest", elbow: "down" }); // both wrists on the table
    k.parentArm(mum, 1, { to: [790, 606], hand: "rest", elbow: "down" });
  }
});
