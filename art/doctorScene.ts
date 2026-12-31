// DOCTOR · "The doctor asks, you answer" (4.4 At the doctor's). Characters come from cast.ts.
import { film, mix, PAL as C, people, TEE, type Kit } from "./cast";
import { couch, eyeChart, plaster, stethoscope, teddy } from "./props";

const KID = { ...TEE, shoes: C.tomato }, SEAT = 700; // the top of the couch

export const doctorScene = film("The doctor asks, you answer", ["hurt", "chest", "plaster", "teddy"], (k: Kit, st) => {
  const swap = st === "teddy"; // the doctor steps closer; at the end Teddy sits next to the doctor
  const doc = { x: st === "hurt" ? 810 : st === "plaster" ? 690 : 612, y: 300, as: people(k).doctor }, kid = { x: swap ? 190 : 330, y: 462 }, bear = swap ? 400 : 150;

  k.wall(mix(C.tile, C.white, 0.6)); eyeChart(k, 90, 90); k.floor(740);
  couch(k, 50, SEAT, 480); k.shadow(doc.x + 4, 898, 230, C.floorD);

  k.parent({ ...doc, look: -1, mood: st === "hurt" ? "smile" : st === "chest" ? "closed" : "happy", legs: "stand", right: { to: [doc.x + 100, 600], hand: "rest" } });
  k.child({ ...kid, mood: st === "hurt" || st === "chest" ? "oh" : st === "plaster" ? "smile" : "happy", outfit: KID, legs: "sit",
    left: { to: [kid.x - 76, 672], hand: "flat" }, right: st === "plaster" ? { to: [450, 560], hand: "flat", elbow: "down" } : { to: [kid.x + 82, 662], hand: "flat" } });
  teddy(k, bear, SEAT + 4, 0.9);

  if (st === "hurt") { stethoscope(k, doc.x, doc.y); k.parentArm(doc, -1, { to: [570, 560], hand: "open", elbow: "down" }); }
  if (st === "chest") { stethoscope(k, doc.x, doc.y, [358, 592]); k.parentArm(doc, -1, { to: [406, 566], hand: "fist", elbow: "down" }); }
  if (st === "plaster") { stethoscope(k, doc.x, doc.y); plaster(k, 428, 590, -50); k.parentArm(doc, -1, { to: [520, 560], hand: "rest", elbow: "down" }); }
  if (st === "teddy") { plaster(k, 280, 634, 100, 0.85); plaster(k, 372, 690, 0, 0.7); plaster(k, 428, 690, 0, 0.7); stethoscope(k, doc.x, doc.y, [414, 640]); k.parentArm(doc, -1, { to: [458, 608], hand: "fist", elbow: "down" }); }
});
