// BIRTHDAY · "Grandpa's birthday" (5.9 Celebrations). Characters come from cast.ts. One table, one cake, one candle that won't go out.
import { film, mix, PAL as C, people, TEE, type Kit } from "./cast";
import { balloon, cake, candle, chair, partyHat, present, table } from "./props";

const KID = { ...TEE, shoes: C.tomato };

export const birthdayScene = film("Grandpa's birthday", ["cake", "blow", "relight", "present"], (k: Kit, st) => {
  const who = people(k), mum = { x: 215, y: 300 }, old = { x: 540, y: 340, as: who.grandpa }, kid = { x: 856, y: 500 }, TOP = 664, gift = st === "present";

  k.wall(mix(C.tile, C.white, 0.5)); k.floor(740);
  balloon(k, 74, 150, C.tomato, [96, 420]); balloon(k, 378, 120, C.pink, [392, 400]); balloon(k, 720, 130, C.teal, [752, 420]); balloon(k, 990, 170, C.mustard, [966, 440]);
  k.shadow(540, 898, 900, C.floorD);

  // ── the people, behind the table ──
  chair(k, 540, { top: 400, seat: 700, foot: 884, w: 180 });
  k.parent({ ...mum, look: 1, mood: st === "relight" ? "surprised" : "happy", legs: "stand" });
  k.parent({ ...old, look: st === "cake" ? -1 : 1, mood: st === "cake" ? "happy" : st === "present" ? "happy" : "surprised", legs: "sit" });
  partyHat(k, 540, 272, C.teal);
  k.child({ ...kid, mood: st === "relight" ? "oh" : st === "blow" ? "happy" : "smile", outfit: KID, legs: "stand" });

  // ── the table, the cake and its candle ──
  table(k, { x: 90, w: 900, top: TOP, foot: 910 });
  cake(k, 540, TOP, 0.8); candle(k, 540, TOP - 78, C.tomato, st === "blow" ? "blown" : st === "relight" ? "sparks" : gift ? "sparks" : "lit");

  // ── the arms ──
  k.parentArm(mum, -1, { to: [128, 640], hand: "rest" });
  k.parentArm(mum, 1, st === "relight" ? { to: [396, 470], hand: "open", elbow: "down" } : { to: [320, 650], hand: "rest" });
  k.parentArm(old, -1, { to: [428, 652], hand: "rest" }); k.parentArm(old, 1, st === "relight" ? { to: [690, 500], hand: "open", elbow: "down" } : { to: [650, 652], hand: "rest" });
  if (gift) { present(k, 738, TOP, 104, C.red); k.childArm(kid, -1, { to: [752, 600], hand: "flat", elbow: "down" }); k.childArm(kid, 1, { to: [944, 650], hand: "rest" }); }
  else { k.childArm(kid, -1, st === "relight" ? { to: [744, 560], hand: "point", elbow: "down" } : { to: [790, 654], hand: "flat" }); k.childArm(kid, 1, { to: [930, 654], hand: "flat" }); }
});
