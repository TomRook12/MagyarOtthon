// NIGHT · the kitchen table after bedtime, two adults (Stages 7 and 8). Characters come from cast.ts.
import { film, mix, PAL as C, people, rect, W, type Kit } from "./cast";
import { chair, mug, paper, pendantLamp, table, tableUnder } from "./props";

export const nightScene = film("The kitchen table at night", ["talk", "differ", "laugh", "asleep"], (k: Kit, st) => {
  const who = people(k), TOP = 640, a = { x: 266, y: 340 }, b = { x: 806, y: 340, as: who.partner }, nod = { ...b, y: 396 }, asleep = st === "asleep";

  k.wall(mix(C.board, C.night, 0.28)); k.window(40, 24, "night"); k.floor(740, mix(C.floor, C.night, 0.2), C.floorD); pendantLamp(k, 540); k.shadow(540, 898, 800, C.floorD);
  chair(k, 270, { top: 380, seat: 700, foot: 890, w: 180 }); chair(k, 810, { top: 380, seat: 700, foot: 890, w: 180 });
  k.parent({ ...a, look: 1, mood: st === "talk" ? "smile" : st === "differ" ? "unsure" : st === "laugh" ? "happy" : "smile", legs: "sit" });
  if (asleep) {   // nodding over the table: the top half has sunk, the feet stay where they were
    k.clip(rect(0, 0, W, TOP + 20), () => k.parent({ ...nod, look: -1, mood: "closed", legs: { hiddenBy: "the table" } }));
    k.clip(rect(0, tableUnder({ top: TOP }) - 10, W, 400), () => k.parent({ ...b, look: -1, mood: "closed", legs: "sit" }));
  } else k.parent({ ...b, look: -1, mood: st === "talk" ? "smile" : st === "differ" ? "surprised" : "happy", legs: "sit" });

  table(k, { x: 110, w: 860, top: TOP, foot: 910 }); mug(k, 430, TOP); mug(k, asleep ? 610 : 650, TOP, C.mustard); paper(k, 490, TOP - 12, 80, 12);

  k.parentArm(a, -1, { to: [200, 632], hand: "rest" });
  k.parentArm(a, 1, st === "differ" ? { to: [430, 480], hand: "open", elbow: "down" } : st === "laugh" ? { to: [410, 500], hand: "open", elbow: "down" } : { to: [368, 626], hand: "rest", elbow: "down" });
  if (asleep) { k.parentArm(nod, -1, { to: [700, 634], hand: "flat", elbow: "out" }); k.parentArm(nod, 1, { to: [900, 634], hand: "flat", elbow: "out" }); }
  else { k.parentArm(b, -1, st === "laugh" ? { to: [716, 630], hand: "rest" } : { to: [660, 500], hand: st === "differ" ? "point" : "open", elbow: "down" }); k.parentArm(b, 1, { to: [890, 632], hand: "rest" }); }
});
