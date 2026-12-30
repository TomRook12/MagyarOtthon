// PHONE · one phone, a parent and the older child (7.1, 7.6 and 8.6). Characters come from cast.ts.
import { film, mix, PAL as C, people, type Kit } from "./cast";
import { boardGame, cat, clock, drawers, phone, sofa } from "./props";

export const phoneScene = film("The phone", ["ask", "drawer", "game"], (k: Kit, st) => {
  const who = people(k), mum = { x: 180, y: 300 }, big = { x: 0, y: 0, as: who.older }, at = (draw: () => void) => k.place(800, 420, 0.82, draw), drawer = st === "drawer";

  k.wall(mix(C.tile, C.white, 0.55)); k.window(290, 60, "dusk"); clock(k, 660, 170); k.floor(740); k.rug(640, 890, 820, 130);
  sofa(k, 570, 900, 1.25);
  at(() => k.parent({ ...big, look: -1, mood: st === "ask" ? "smile" : drawer ? "unsure" : "happy", legs: "sit" }));
  if (st === "ask") phone(k, 700, 560);
  at(() => { k.parentArm(big, -1, st === "ask" ? { to: [-118, 218], hand: "fist", elbow: "down" } : drawer ? { to: [-92, 300], hand: "rest" } : { to: [-160, 200], hand: "point", elbow: "down" }); k.parentArm(big, 1, { to: [84, 300], hand: "rest" }); });

  k.shadow(190, 898, 230, C.floorD);
  k.parent({ ...mum, look: 1, mood: st === "ask" ? "unsure" : drawer ? "smile" : "happy", legs: "stand", left: { to: [88, 602], hand: "rest" } });
  drawers(k, 340, 650, 200, 890, drawer);
  if (drawer) { phone(k, 410, 650); k.S([[336, 696], [544, 696], [544, 690], [336, 690]], C.dark); drawers(k, 340, 650, 200, 890, true); phone(k, 410, 632); k.parentArm(mum, 1, { to: [368, 610], hand: "fist", elbow: "down" }); }
  else if (st === "game") { boardGame(k, 440, 652); k.parentArm(mum, 1, { to: [352, 596], hand: "point", elbow: "down" }); }
  else k.parentArm(mum, 1, { to: [370, 480], hand: "open", elbow: "down" });
  cat(k, "asleep", 560, 950, false, 0.7);
});
