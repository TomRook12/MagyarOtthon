// TALE · "The poor man and the talking frog" (6.5 Once upon a time). A tale the parent tells, so nobody from the family is in it.
import { ell, film, mix, PAL as C, people, rect, sm, W, type Kit } from "./cast";
import { castle, frog, well } from "./props";

export const taleScene = film("The poor man and the talking frog", ["frog", "speak", "prince"], (k: Kit, st) => {
  const who = people(k), man = { x: 250, y: 310, as: who.poor }, prince = { x: 640, y: 300, as: who.prince };

  // ── hills, sun and castle ──
  k.S(rect(-10, -10, W + 20, 700), mix(C.moon, C.pink, 0.35)); k.S(ell(930, 120, 58, 58), C.mustard);
  k.S(sm([[-40, 660], [160, 430], [380, 560], [620, 400], [860, 560], [1120, 460], [1120, 760], [-40, 760]]), mix(C.leaf, C.tile, 0.6));
  castle(k, 470, 470, 0.72);
  k.S(sm([[330, 500], [520, 446], [800, 480], [1120, 470], [1120, 720], [300, 720]]), mix(C.leaf, C.white, 0.3));
  k.floor(680, mix(C.leaf, C.white, 0.22), mix(C.leaf, C.dark, 0.2));

  // ── the well, the frog, and what the frog becomes ──
  k.shadow(890, 890, 360, C.leaf); well(k, 890, 890);
  if (st === "prince") { k.shadow(640, 900, 240, C.leaf); k.parent({ ...prince, look: -1, mood: "happy", legs: "stand", left: { to: [500, 470], hand: "open", elbow: "down" }, right: { to: [736, 606], hand: "rest" } }); }
  else frog(k, 890, 716, st === "speak");

  // ── the poor man ──
  k.shadow(260, 900, 240, C.leaf);
  k.parent({ ...man, look: 1, mood: st === "frog" ? "smile" : "surprised", legs: "stand",
    left: st === "prince" ? { to: [92, 380], hand: "open", elbow: "down" } : { to: [162, 610], hand: "rest" },
    right: st === "frog" ? { to: [430, 560], hand: "point", elbow: "down" } : st === "prince" ? { to: [350, 610], hand: "rest" } : { to: [420, 480], hand: "open", elbow: "down" } });
});
