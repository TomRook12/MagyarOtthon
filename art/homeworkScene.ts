// HOMEWORK · "Homework at the table" (frames: slump, look, give, found, cat, done). Characters come from cast.ts.
import { ell, film, PAL as C, rect, W, type ChildMood, type Kit, type ParentMood } from "./cast";
import { pencil, catDrawing, paper, book, milk, chair, stool, table, tableUnder } from "./props";

export const homeworkScene = film("Homework at the table", ["slump", "look", "give", "found", "cat", "done"], (k: Kit, st) => {
  const { S } = k;
  const TABLE = { x: 200, w: 860, top: 690, apron: 22, foot: 910 }, under = tableUnder(TABLE);

  // ── the room ───────────────────────────────────────────────────────────
  k.wall();
  k.window(40, 70, "day", C.tile);
  k.floor(740);
  if (st === "done") { // the cat drawing, pinned on the wall between the two heads
    paper(k, 560, 232, 180, 186);
    catDrawing(k, 650, 296, 0.66);
    S(ell(580, 246, 6, 6, 0, 10), C.tomato); S(ell(720, 246, 6, 6, 0, 10), C.tomato);
  }

  // ── the people, sitting behind the table, on stools; the legs show under it ──
  // Two passes, split at the table's lower edge: when the child slumps, only the upper half moves down.
  const dad = { x: 420, y: 362, look: -1 as const, legs: { hiddenBy: "the table; drawn in the pass below it" }, mood: (st === "look" ? "unsure" : st === "give" || st === "found" || st === "cat" ? "happy" : "smile") as ParentMood };
  const kid = { x: 800, y: st === "slump" ? 610 : 520, legs: { hiddenBy: "the table; drawn in the pass below it" }, mood: (st === "slump" ? "cross" : st === "look" ? "oh" : "happy") as ChildMood };
  stool(k, 424, 896, 1.05); stool(k, kid.x, 896, 0.92);
  k.clip(rect(-20, under, W + 40, 300), () => { k.parent({ ...dad, legs: "sit" }); k.child({ ...kid, y: 520, legs: "sit" }); });
  k.clip(rect(-20, -20, W + 40, under + 20), () => { k.parent(dad); k.child(kid); });

  // ── the empty chair at the far left, facing the table ────────────────
  chair(k, 110);

  // ── the table, seen from the front: its top at y 690 ──
  k.shadow(630, 914, 800, C.floorD);
  table(k, TABLE);

  // ── the exercise book: lies open on the table between them, low profile, never upright ──
  book(k, { lifted: st === "look", written: st === "done" });

  // ── the glass of milk on the table, three-quarters full ──────────────
  milk(k);

  // ── the pencil lying on the table, left of the cat sheet ───────────────
  if (st === "cat" || st === "done") pencil(k, [206, 694], 1, 0, 130);

  // ── arms: in front of the table, resting on it or doing the job ──────
  if (st === "slump") {
    k.chinOnArms(kid.x, 690);
    k.parentArm(dad, -1, { to: [212, 606], hand: "open", elbow: "down" });
    k.parentArm(dad, 1, { to: [490, 684], hand: "flat", elbow: "in" });
  } else if (st === "look") {
    k.childArm(kid, -1, { to: [702, 652], hand: "grip", elbow: "down" }); // lifts the near page
    k.childArm(kid, 1, { to: [902, 684], hand: "rest", elbow: "out" });
    k.parentArm(dad, -1, { to: [370, 684], hand: "flat" });
    k.parentArm(dad, 1, { to: [574, 580], hand: "point", elbow: "down", turn: 30 }); // points at the book, stops short of it
  } else if (st === "give") {
    // The parent hands it over, the child has not got it yet: the line is "Here's YOUR pencil!", said by the parent.
    k.parentArm(dad, -1, { to: [370, 684], hand: "flat" });
    pencil(k, [650, 412], -0.16, 0.99, 180); // drawn before the hand, so the fist closes over its lower half
    k.parentArm(dad, 1, { to: [606, 556], hand: "fist", elbow: "down" });
    k.childArm(kid, -1, { to: [676, 590], hand: "open", elbow: "down" }); // reaches for it, stops short of it
    k.childArm(kid, 1, { to: [902, 684], hand: "rest", elbow: "out" });
  } else if (st === "found") {
    pencil(k, [946, 366], -0.32, 0.95, 196); // drawn before the hand, so the fingers close over its middle
    k.childArm(kid, 1, { to: [902, 520], hand: "grip", elbow: "out" });
    k.childArm(kid, -1, { to: [772, 684], hand: "rest", elbow: "out" });
    k.parentArm(dad, -1, { to: [370, 684], hand: "flat" });
    k.parentArm(dad, 1, { to: [490, 684], hand: "flat", elbow: "in" });
  } else if (st === "cat") {
    k.childArm(kid, -1, { to: [696, 606], hand: "grip", elbow: "out" }); // arms go behind the sheet
    k.childArm(kid, 1, { to: [904, 606], hand: "grip", elbow: "out" });
    paper(k, 692, 580, 216, 180); // the sheet, held up
    catDrawing(k, 800, 640, 0.75);
    k.childHand(kid, -1, { to: [696, 606], hand: "grip" }); // hands in front of the sheet's edges
    k.childHand(kid, 1, { to: [904, 606], hand: "grip" });
    k.parentArm(dad, -1, { to: [370, 684], hand: "flat" });
    k.parentArm(dad, 1, { to: [490, 684], hand: "flat", elbow: "in" });
  } else {
    k.childArm(kid, 1, { to: [884, 504], hand: "open", elbow: "out" }); // one arm up
    k.childArm(kid, -1, { to: [766, 684], hand: "rest", elbow: "out" });
    k.parentArm(dad, -1, { to: [370, 684], hand: "flat" });
    k.parentArm(dad, 1, { to: [490, 684], hand: "flat", elbow: "in" });
  }
});
