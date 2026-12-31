// CALL · "Grandma asks about everything" (4.6 Calling grandma). Characters come from cast.ts. The grandparents are on the screen.
import { film, mix, PAL as C, people, rect, TEE, W, type Kit } from "./cast";
import { catDrawing, paper, screen, table } from "./props";

const KID = { ...TEE, shoes: C.tomato }, TOP = 700;

export const callScene = film("Grandma asks about everything", ["wave", "forehead", "drawing", "bye"], (k: Kit, st) => {
  const who = people(k), kid = { x: 200, y: st === "drawing" ? 440 : 500 }, late = st === "bye";
  k.wall(late ? mix(C.board, C.night, 0.14) : mix(C.board, C.mustard, 0.12)); k.window(60, 40, late ? "night" : "dusk"); k.floor(740);
  table(k, { x: 40, w: 1000, top: TOP, foot: 920 });

  screen(k, 400, 220, 560, 460, () => {
    const at = (x: number, y: number, s: number, draw: () => void) => k.place(x, y, s, draw), hid = { hiddenBy: "the screen" };
    at(570, 420, 0.86, () => k.parent({ x: 0, y: 0, look: 1, mood: st === "drawing" ? "surprised" : late ? "closed" : "happy", legs: hid, as: who.grandma, left: st === "wave" || late ? { to: [-150, 60], hand: "open", elbow: "down" } : null }));
    if (st === "forehead") at(810, 722, 2.3, () => k.parent({ x: 0, y: 0, look: -1, mood: "surprised", legs: hid, as: who.grandpa })); // much too close
    else at(800, 400, 0.86, () => k.parent({ x: 0, y: 0, look: -1, mood: st === "wave" ? "surprised" : "happy", legs: hid, as: who.grandpa, right: late ? { to: [140, 60], hand: "open", elbow: "down" } : null }));
  });

  k.clip(rect(0, 0, W, TOP + 2), () => k.child({ ...kid, mood: st === "forehead" ? "oh" : late ? "asleep" : "happy", outfit: KID, legs: { hiddenBy: "the table" },
    right: st === "wave" || late ? { to: [322, 500], hand: "open", elbow: "down" } : null }));
  if (st === "drawing") {
    ([-1, 1] as const).forEach((s) => k.childArm(kid, s, { to: [kid.x + s * 104, 560], hand: "grip" }));
    paper(k, 96, 532, 208, 168); catDrawing(k, 196, 586, 0.68);
    ([-1, 1] as const).forEach((s) => k.childHand(kid, s, { to: [kid.x + s * 104, 560], hand: "grip" }));
  } else k.childArm(kid, -1, { to: [126, 690], hand: "flat" });
  if (st === "forehead") k.childArm(kid, 1, { to: [326, 540], hand: "point", elbow: "down", turn: 60 });
});
