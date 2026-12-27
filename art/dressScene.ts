// DRESS · "Getting dressed" (final/getting-ready.mjs, art "dress"). Characters come from cast.ts.
// The child stands in pyjamas in every frame but the last, where they wear the kit's TEE outfit.
import { film, PAL as C, PYJAMAS, TEE, type Arm, type Kit } from "./cast";
import { stool, foldedTee, trousersOver, trousersHeld, bed, cat } from "./props";

export const dressScene = film("Getting dressed", ["refuse", "search", "cat", "dressed", "happy"], (k: Kit, st) => {
  const { L } = k;
  const CX = 400, CY = 520;        // child, standing: centre of the face
  const MX = 620, MY = 300;        // parent, standing: centre of the face
  const DAY = { ...TEE, longLegs: true }; // the clothes from the stool
  const kid = st === "happy" ? DAY : PYJAMAS;
  const hasTee = st !== "happy";                                  // folded T-shirt on the stool
  const hasShorts = st === "refuse" || st === "search" || st === "cat"; // trousers on the stool

  // ── the room ───────────────────────────────────────────────────────────
  k.wall();
  k.window(60, 40, "day");
  k.floor(740);
  k.rug(520, 862, 500, 170, C.tomato);

  // ── low wooden stool, left; its legs stand on the floor at the front ──
  k.shadow(160, 892, 230, C.floorD);
  stool(k);

  // folded red-and-cream T-shirt, with its neck showing and two short sleeves
  if (hasTee) {
    foldedTee(k);
  }

  // trousers laid over the front of the T-shirt: dark teal, clear waistband, two legs
  if (hasShorts) {
    trousersOver(k);
  }

  // ── low bed, right: thin mattress, a visible gap under the frame ──────
  k.shadow(895, 902, 340, C.floorD);
  bed(k, "made", 290);

  // ── the parent, standing behind the cat ─────────────────────────────────
  const parentO = (o: { look: 1 | -1; mood: "smile" | "happy" | "unsure"; left: Arm; right: Arm }) => k.parent({ x: MX, y: MY, legs: "stand", ...o });
  if (st === "refuse") parentO({ look: 1, mood: "unsure", left: { to: [MX - 100, 548], hand: "grip", elbow: "out" }, right: { to: [MX + 104, 548], hand: "grip", elbow: "out" } });
  if (st === "search") parentO({ look: -1, mood: "unsure", left: { to: [MX - 96, 620], hand: "rest", elbow: "down" }, right: { to: [MX + 210, 660], hand: "open", elbow: "down" } });
  if (st === "cat") parentO({ look: 1, mood: "happy", left: { to: [MX - 100, 600], hand: "rest", elbow: "down" }, right: { to: [MX + 104, 548], hand: "grip", elbow: "out" } });
  if (st === "dressed") parentO({ look: 1, mood: "smile", left: { to: [MX - 76, 622], hand: "rest", elbow: "down" }, right: { to: [MX + 168, 384], hand: "open", elbow: "down" } });
  if (st === "happy") parentO({ look: 1, mood: "happy", left: { to: [MX - 160, 380], hand: "open" }, right: { to: [MX + 160, 380], hand: "open" } });

  // ── the cat: plump, grey, curled on the rug; tail round the front ────────
  cat(k, st === "cat" ? "asleep in a sock" : "asleep", 560, 916);

  // ── the child, standing, in front of the cat ─────────────────────────────
  if (st === "refuse") {
    k.crossChild({ x: CX, y: CY, outfit: kid, legs: "stand" });
    L([[CX + 96, CY - 86], [CX + 114, CY - 102]], 3); L([[CX + 104, CY - 62], [CX + 128, CY - 64]], 3);
  }
  if (st === "search") k.child({ x: CX, y: CY, legs: "stand", mood: "smile", outfit: kid, left: { to: [CX - 114, CY + 200], hand: "open", elbow: "down" }, right: { to: [CX + 114, CY + 200], hand: "open", elbow: "down" } }); // shrug: palms open, arms out at waist height
  if (st === "cat") k.child({ x: CX, y: CY, legs: "stand", mood: "happy", outfit: kid, left: { to: [CX - 74, CY + 236], hand: "rest", elbow: "down" }, right: { to: [CX + 150, CY + 200], hand: "point", elbow: "down" } });
  if (st === "dressed") {
    k.child({ x: CX, y: CY, legs: "stand", mood: "smile", outfit: kid, left: { to: [CX - 126, CY + 52], hand: "fist", elbow: "down" }, right: { to: [CX + 74, CY + 236], hand: "rest", elbow: "down" } });
    // the trousers, held out to the side so that nobody takes them for worn: they hang from the raised fist
    trousersHeld(k, CX - 128, CY + 34);
    k.childArm({ x: CX, y: CY, outfit: kid }, -1, { to: [CX - 126, CY + 52], hand: "fist", elbow: "down" });
  }
  if (st === "happy") k.child({ x: CX, y: CY, legs: "stand", mood: "happy", outfit: DAY, left: { to: [CX - 92, CY - 10], hand: "open" }, right: { to: [CX + 92, CY - 10], hand: "open" } });
});
