// SCHOOL · "At the school gate" (3.1, home time). Characters come from cast.ts. Outdoors, pavement, school building behind.
import { film, mix, PAL as C, rect, TEE, W, type Kit } from "./cast";
import { bag, bagStraps, schoolBuilding } from "./props";

const KID = { ...TEE, shoes: C.tomato };
const KX = 300; // the child's middle, every frame
const PARENT_X = 700;

export const schoolScene = film("At the school gate", ["meet", "shrug", "laugh", "walk"], (k: Kit, st) => {
  const { S } = k;
  const walk = st === "walk";
  const px = walk ? 640 : PARENT_X;
  const bagOnGround = !walk; // the parent's bag lies on the pavement until they walk off

  // ── outdoors: sky, pavement and the school building behind ──
  S(rect(-10, -10, W + 20, 760), mix(C.tile, C.white, 0.55));
  schoolBuilding(k);
  k.floor(740, C.shade, mix(C.shade, C.dark, 0.2));

  k.shadow(KX + 12, 904, 200, C.teal);
  k.shadow(px + 10, 898, 230, C.teal);

  // ── the parent's bag on the pavement, and the child's own bag on its back ──
  if (bagOnGround) bag(k, 440, 616, 130, 120);
  bag(k, KX - 88, 596, 176, 140);

  // ── the child: standing, school bag on its back ──
  if (st === "meet") {
    k.child({ x: KX, y: 520, mood: "happy", legs: "stand", outfit: KID,
      left: { to: [KX - 68, 722], hand: "rest" }, right: { to: [460, 660], hand: "open" } });
  } else if (st === "shrug") {
    k.child({ x: KX, y: 520, mood: "smile", legs: "stand", outfit: KID,
      left: { to: [KX - 104, 590], hand: "open", elbow: "up" }, right: { to: [KX + 104, 590], hand: "open", elbow: "up" } });
  } else if (st === "laugh") {
    k.child({ x: KX, y: 520, mood: "happy", legs: "stand", outfit: KID,
      left: { to: [KX - 68, 722], hand: "rest" }, right: { to: [KX + 68, 722], hand: "rest" } });
  } else {
    k.child({ x: KX, y: 520, mood: "happy", legs: "stand", outfit: KID,
      left: { to: [KX - 68, 722], hand: "rest" }, right: { to: [452, 650], hand: "fist", elbow: "in" } });
  }
  bagStraps(k, KX);

  // ── the parent: bends to greet is not drawn; stands at the child's side ──
  const parentMood = st === "meet" ? "smile" : st === "shrug" ? "unsure" : st === "laugh" ? "happy" : "happy";
  const look = -1 as const; // everyone faces left, towards the child, and the walk goes left, away from the school door
  if (st === "walk") {
    k.parent({ x: px, y: 300, look, mood: "happy", legs: "stand",
      left: { to: [452, 650], hand: "fist", elbow: "out" }, right: { to: [px + 76, 722], hand: "rest" } });
  } else {
    k.parent({ x: px, y: 300, look, mood: parentMood, legs: "stand",
      left: { to: [600, 600], hand: "rest" }, right: { to: [px + 90, 600], hand: "rest" } });
  }
});
