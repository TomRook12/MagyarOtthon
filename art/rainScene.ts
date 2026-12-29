// RAIN · "It's raining" (3.6). Characters come from cast.ts. Living room with a big window: rain outside, then the sun.
import { COAT, film, mix, PAL as C, TEE, type Kit } from "./cast";
import { coatTrim, crossMarks, rainWindow, umbrella } from "./props";

const KX = 380; // the child's middle, every frame
const PX = 800; // the parent's middle
const WIN = { x: 230, y: 90, w: 640, h: 360 };

export const rainScene = film("It's raining", ["window", "cross", "umbrella", "sun"], (k: Kit, st) => {
  const outside = st === "sun" ? "sun" : "rain";
  const coat = st === "umbrella" || st === "sun"; // the coat goes on for the umbrella, and stays on
  const outfit = coat ? { ...COAT, shoes: C.tomato } : { ...TEE, shoes: C.tomato };
  const mum = { x: PX, y: 300, look: -1 as const, legs: "stand" as const };

  // ── the room: a plain wall, the floor, and the big window ──
  k.wall(mix(C.board, C.mustard, 0.12));
  k.floor(740);
  rainWindow(k, WIN.x, WIN.y, WIN.w, WIN.h, outside);

  // ── the child ──
  k.shadow(KX + 12, 904, 200, C.teal);
  if (st === "cross") {
    k.crossChild({ x: KX, y: 520, legs: "stand", outfit });
    crossMarks(k, KX, 520);
  } else if (st === "window") {
    k.child({ x: KX, y: 520, mood: "smile", legs: "stand", outfit,
      left: { to: [KX - 68, 722], hand: "rest" }, right: { to: [KX + 68, 722], hand: "rest" } });
  } else if (st === "umbrella") {
    k.child({ x: KX, y: 520, mood: "smile", legs: "stand", outfit, left: { to: [KX - 68, 722], hand: "rest" } });
    coatTrim(k, KX);
    umbrella(k, KX + 40, 230, 190, C.tomato, [KX + 95, 540]); // the stick, then the fist that holds it
    k.childArm({ x: KX, y: 520, outfit }, 1, { to: [KX + 95, 540], hand: "fist", elbow: "out" });
    k.childHand({ x: KX, y: 520, outfit }, 1, { to: [KX + 95, 540], hand: "fist", elbow: "out" });
  } else {
    k.child({ x: KX, y: 520, mood: "happy", legs: "stand", outfit,
      left: { to: [KX - 68, 722], hand: "rest" }, right: { to: [KX + 68, 722], hand: "rest" } });
  }
  if (coat && st !== "umbrella") coatTrim(k, KX);

  // ── the parent, beside the child ──
  const pMood = st === "cross" ? "unsure" : st === "umbrella" ? "surprised" : st === "sun" ? "happy" : "smile";
  k.parent({ ...mum, mood: pMood,
    left: { to: [PX - 80, 690], hand: "rest" }, right: { to: [PX + 80, 690], hand: "rest" } });
});
