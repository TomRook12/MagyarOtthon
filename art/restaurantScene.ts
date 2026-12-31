// RESTAURANT · "Eating out" (5.10). Characters come from cast.ts. One table with a checked cloth, a waiter, and a glass of water that doesn't last.
import { film, mix, PAL as C, people, TEE, type Kit } from "./cast";
import { chair, coins, pad, pendantLamp, dinnerPlate, steam, table, tableCloth, tumbler } from "./props";

const KID = { ...TEE, shoes: C.tomato };

export const restaurantScene = film("Eating out", ["order", "hot", "spill", "bill"], (k: Kit, st) => {
  const who = people(k), mum = { x: 200, y: 340 }, kid = { x: 510, y: 430 }, man = { x: 870, y: 300, as: who.waiter }, TOP = 640;

  k.wall(mix(C.pink, C.board, 0.55)); k.window(400, 60, "night", C.teal); pendantLamp(k, 120, 0.72); k.floor(740); k.shadow(370, 900, 600, C.floorD); k.shadow(872, 898, 230, C.floorD);

  // ── the people ──
  chair(k, 205, { top: 380, seat: 700, foot: 890, w: 180 }); chair(k, 510, { top: 400, seat: 700, foot: 884, w: 164 });
  k.parent({ ...mum, look: 1, mood: st === "spill" ? "surprised" : st === "hot" ? "unsure" : "smile", legs: "sit" });
  k.child({ ...kid, mood: st === "order" ? "happy" : st === "bill" ? "smile" : "oh", outfit: KID, legs: "sit" });
  k.parent({ ...man, look: -1, mood: st === "spill" ? "surprised" : st === "bill" ? "happy" : "smile", legs: "stand", right: { to: [966, 590], hand: "rest" } });

  // ── the table ──
  table(k, { x: 50, w: 640, top: TOP, foot: 910 }); tableCloth(k, 50, TOP, 640);
  if (st === "order") { dinnerPlate(k, 190, TOP, null); dinnerPlate(k, 520, TOP, null); }
  else { dinnerPlate(k, 190, TOP, st === "bill" ? null : C.leaf); dinnerPlate(k, 520, TOP, st === "bill" ? null : C.mustard); }
  if (st === "hot") steam(k, 520, TOP - 50);
  tumbler(k, st === "spill" ? 372 : 360, TOP, st === "spill");
  if (st === "bill") coins(k, 640, TOP - 8);

  // ── the arms ──
  k.parentArm(mum, -1, { to: [96, 626], hand: "rest" });
  k.parentArm(mum, 1, st === "spill" ? { to: [330, 480], hand: "open", elbow: "down" } : { to: [298, 626], hand: "rest" });
  k.childArm(kid, -1, st === "spill" ? { to: [424, 560], hand: "open", elbow: "down" } : { to: [432, 622], hand: "rest" });
  k.childArm(kid, 1, st === "order" ? { to: [640, 530], hand: "point", elbow: "down" } : st === "hot" ? { to: [628, 540], hand: "open", elbow: "down" } : { to: [598, 622], hand: "rest" });
  if (st === "order" || st === "bill") pad(k, 742, 520);
  k.parentArm(man, -1, st === "order" || st === "bill" ? { to: [760, 570], hand: "fist", elbow: "down" } : st === "hot" ? { to: [782, 590], hand: "rest" } : { to: [736, 530], hand: "open", elbow: "down" });
});
