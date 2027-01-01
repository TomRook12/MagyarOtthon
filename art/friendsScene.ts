// FRIENDS · dinner with friends, late (Stage 8). Characters come from cast.ts. Four at the table; in the last frame one has gone home.
import { film, mix, PAL as C, people, rect, W, type Kit } from "./cast";
import { chair, glass, pendantLamp, dinnerPlate, soupBowl, table, tableUnder } from "./props";

export const friendsScene = film("Dinner with friends", ["talking", "toast", "quarrel", "late"], (k: Kit, st) => {
  const who = people(k), TOP = 650, late = st === "late", toast = st === "toast", row = st === "quarrel";
  const P = [{ x: 150, y: 340 }, { x: 410, y: 340, as: who.friendA }, { x: 670, y: 340, as: who.partner }, { x: 930, y: 340, as: who.friendB }];
  const mood = { talking: ["smile", "happy", "surprised", "happy"], toast: ["happy", "happy", "happy", "happy"], quarrel: ["unsure", "surprised", "surprised", "unsure"], late: ["closed", "happy", "closed", "smile"] } as const;

  k.wall(mix(C.board, C.tomato, 0.14)); k.window(420, 40, "night", C.teal); k.floor(740); pendantLamp(k, 200); pendantLamp(k, 880); k.shadow(540, 898, 980, C.floorD);
  P.forEach((q) => chair(k, q.x + 4, { top: 390, seat: 700, foot: 890, w: 180 }));
  P.forEach((q, i) => { if (late && i === 3) return;
    const p = { ...q, look: (i < 2 ? 1 : -1) as 1 | -1, mood: mood[st as "talking"][i] };
    if (late && i !== 1) { k.clip(rect(0, 0, W, TOP + 20), () => k.parent({ ...p, y: 390, legs: { hiddenBy: "the table" } })); k.clip(rect(0, tableUnder({ top: TOP }) - 10, W, 400), () => k.parent({ ...p, legs: "sit" })); }
    else k.parent({ ...p, legs: "sit" }); });

  table(k, { x: 30, w: 1020, top: TOP, foot: 910 });
  if (late) { dinnerPlate(k, 300, TOP, null); dinnerPlate(k, 860, TOP, null); glass(k, 960, TOP - 2, C.white); }
  else { dinnerPlate(k, 330, TOP); dinnerPlate(k, 850, TOP, C.mustard); soupBowl(k, 560, TOP, 0.7); if (!toast) [168, 700, 966].forEach((x) => glass(k, x, TOP - 2)); }

  // ── the arms ──
  const arm = (i: number, side: 1 | -1, to: [number, number], hand: "open" | "rest" | "point" | "fist" | "flat", y?: number) => k.parentArm(y ? { ...P[i], y } : P[i], side, { to, hand, ...(hand === "rest" || hand === "flat" ? {} : { elbow: "down" as const }) });
  if (toast) {
    ([[0, 1, 288, 389], [1, 1, 528, 389], [2, -1, 562, 389], [3, -1, 800, 389]] as const).forEach(([i, side, x, y]) => { glass(k, x + (side > 0 ? 6 : -6), y - 2 + 14); arm(i, side, [x, y + 26], "fist"); });
    arm(0, -1, [70, 636], "rest"); arm(1, -1, [322, 636], "rest"); arm(2, 1, [752, 636], "rest"); arm(3, 1, [1010, 636], "rest");
  } else if (late) {
    arm(0, -1, [64, 644], "flat", 390); arm(0, 1, [236, 644], "flat", 390); arm(1, -1, [270, 440], "open"); arm(1, 1, [558, 440], "open"); arm(2, -1, [592, 644], "flat", 390); arm(2, 1, [756, 644], "flat", 390);
  } else {
    arm(0, -1, [70, 636], "rest"); arm(0, 1, [252, 636], "rest"); arm(3, 1, [1010, 636], "rest");
    if (row) { arm(1, -1, [322, 636], "rest"); arm(1, 1, [552, 440], "point"); arm(2, -1, [528, 560], "open"); arm(2, 1, [752, 636], "rest"); arm(3, -1, [842, 620], "rest"); }
    else { arm(1, -1, [268, 436], "open"); arm(1, 1, [482, 636], "rest"); arm(2, -1, [524, 436], "open"); arm(2, 1, [752, 636], "rest"); arm(3, -1, [784, 440], "point"); }
  }
});
