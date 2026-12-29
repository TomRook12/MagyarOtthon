// BAKING · "Baking takes twice as long together" (3.5). Characters come from cast.ts. Kitchen: the table in front, the oven behind.
// The child and the parent stand behind the table, as at dinner: the table hides their hips, and their legs show under it.
import { film, mix, PAL as C, sm, TEE, type Arm, type ParentMood, type ChildMood, type Kit } from "./cast";
import { cake, cat, egg, flourBag, flourCloud, flourDust, mixingBowl, oven, spoon, table } from "./props";

const KID = { ...TEE, shoes: C.tomato };
const KX = 330, KY = 520; // the child's middle and face
const PX = 760; // the parent's middle
const WOOD = mix(C.floorD, C.hairA, 0.35); // the wooden spoon
const BOWL_X = 500, TOP = 616;
const BAG_S = 0.45; // the small flour sack: 45% of the old size
const CAKE_X = (KX + PX) / 2; // the cake, midway between the child and the parent

type Frame = "start" | "flour" | "mess" | "cake";

export const bakingScene = film("Baking", ["start", "flour", "mess", "cake"], (k: Kit, st: string) => {
  const f = st as Frame;
  const mood: ChildMood = f === "cake" || f === "start" ? "happy" : "smile";
  const pMood: ParentMood = f === "start" ? "smile" : f === "flour" || f === "mess" ? "unsure" : "happy";
  const mum = { x: PX, y: 300, look: -1 as const, legs: "stand" as const };
  const kid = { x: KX, y: KY };

  // ── the kitchen wall and floor, the oven behind the table, and the flour on the floor in the mess ──
  k.wall(mix(C.board, C.tile, 0.22));
  k.floor(740);
  oven(k, 940, 740);
  if (f === "mess") flourDust(k, [[200, 790, 22], [380, 826, 28], [560, 780, 20], [700, 850, 30], [860, 796, 24], [980, 858, 26], [120, 858, 20]]);

  // ── the cat by the table, in the mess; drawn after the table below, so its tail is in front of the table leg ──

  // ── the child and the parent, behind the table ──
  k.child({ x: KX, y: KY, mood, legs: "stand", outfit: KID });
  k.parent({ ...mum, mood: pMood });
  if (f === "mess") flourDust(k, [[298, 512, 9], [366, 520, 9], [300, 438, 9], [330, 428, 10], [362, 440, 9], [346, 456, 7], [316, 462, 6]]); // flour on the cheeks and hair

  // ── the parent's arms, behind the table: hands on its top, out of sight below it, or up when the cake is done ──
  const pl: Arm = f === "cake" ? { to: [PX - 100, 250], hand: "open", elbow: "up" } : { to: [PX - 64, 610], hand: "rest", elbow: "down" };
  const pr: Arm = f === "cake" ? { to: [PX + 100, 250], hand: "open", elbow: "up" } : { to: [PX + 64, 610], hand: "rest", elbow: "down" };
  k.parentArm(mum, -1, pl);
  k.parentArm(mum, 1, pr);

  // ── the table in the foreground ──
  table(k, { x: 120, w: 880, top: TOP });
  if (f !== "cake") { egg(k, 170, TOP); egg(k, 214, TOP); }

  // ── the cat, after the table, so its tail is not cut by the table leg ──
  if (f === "mess") { cat(k, "sitting", 70, 900); flourDust(k, [[40, 790, 8], [62, 812, 7], [88, 778, 8], [54, 846, 7], [96, 836, 7], [30, 830, 6]]); }

  // ── flour on the table top, big patches, in the mess ──
  if (f === "mess") flourDust(k, [[240, 632, 16], [330, 646, 20], [430, 630, 14], [520, 650, 18], [640, 634, 16], [740, 648, 20], [820, 632, 14], [900, 648, 16], [370, 674, 12], [600, 678, 14], [780, 686, 12]]);

  // ── the bowl, the cake, and the sack ──
  if (f === "cake") cake(k, CAKE_X, TOP);
  else mixingBowl(k, BOWL_X, TOP, 1, f === "flour" || f === "mess");
  if (f === "flour") {
    // the sack held tilted over the bowl, its open mouth pointing down into it
    flourBag(k, 440, 518, BAG_S, 135);
    k.S(sm([[502, 582], [513, 582], [517, 612], [498, 612]]), C.white); k.L([[502, 582], [498, 612]], 1.2); k.L([[513, 582], [517, 612]], 1.2); // the stream from the mouth into the bowl
    flourCloud(k, 490, 455, 0.75);
  } else if (f === "mess") {
    flourBag(k, 900, 640, BAG_S, 90); // lying on its side
  } else if (f === "start") {
    flourBag(k, 960, TOP, BAG_S, 0);
    spoon(k, [410, 400], [440, 530], 24, 15, WOOD); // the spoon, held up by the child's right hand
  }

  // ── the child's arms, drawn after the table so the hands sit on it ──
  const arms: Record<string, [Arm, Arm]> = {
    start: [{ to: [200, 646], hand: "flat", elbow: "out" }, { to: [440, 530], hand: "fist", elbow: "in" }],
    flour: [{ to: [200, 646], hand: "flat", elbow: "out" }, { to: [440, 518], hand: "fist", elbow: "in" }],
    mess: [{ to: [260, 646], hand: "flat", elbow: "out" }, { to: [400, 640], hand: "rest", elbow: "out" }],
    cake: [{ to: [KX - 100, 430], hand: "open", elbow: "out" }, { to: [KX + 100, 430], hand: "open", elbow: "out" }],
  };
  const [l, r] = arms[f];
  k.childArm(kid, -1, l);
  k.childArm(kid, 1, r);
  if (f === "start" || f === "flour") k.childHand(kid, 1, r); // the fingers close over the spoon or the sack
});
