// HOMEWORK · "Homework at the table" (frames: slump, look, found, cat, done). Characters come from cast.ts.
import { ell, film, joint, mix, PAL as C, rect, sm, W, type ChildMood, type Kit, type ParentMood } from "./cast";
import type { P } from "./core";

const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pts = (a: [number, number][]): P[] => a.map(([x, y]): P => [x, y]);

export const homeworkScene = film("Homework at the table", ["slump", "look", "found", "cat", "done"], (k: Kit, st) => {
  const { S, L, D, box } = k;
  const wood = mix(C.hairA, C.mustard, 0.42), woodD = mix(C.hairA, C.dark, 0.25), woodL = mix(wood, C.white, 0.3);

  // The wrist and the hand's angle that childArm / parentArm would give, for a hand drawn again over a sheet.
  const reach = (sh: P, to: P, u: number, f: number, elbow: "out" | "in" | "up" | "down", side: 1 | -1) => {
    const { mid, end } = joint(sh, to, u, f, (m) => ({ out: m[0] * side, in: -m[0] * side, up: -m[1], down: m[1] })[elbow]);
    return { wrist: lerp(end, mid, -0.02), ang: Math.atan2(end[1] - mid[1], end[0] - mid[0]) + Math.PI / 2 };
  };

  // a chunky mustard pencil: tip at b, along (dx, dy) for len px, pink eraser at the far end
  const pencil = (b: P, dx: number, dy: number, len: number) => {
    const l = Math.hypot(dx, dy), u: P = [dx / l, dy / l], n: P = [-u[1], u[0]], at = (t: number, s: number): P => [b[0] + u[0] * t + n[0] * s, b[1] + u[1] * t + n[1] * s];
    const w = 12, tip = 20, e = len * 0.84;
    S([at(0, 0), at(tip, -w), at(tip, w)], mix(C.white, C.mustard, 0.4));
    S([at(0, 0), at(7, -4.5), at(7, 4.5)], C.dark);
    S([at(tip, -w), at(e, -w), at(e, w), at(tip, w)], C.mustard);
    S([at(e, -w), at(len, -w * 0.6), at(len, w * 0.6), at(e, w)], C.pink);
    box([at(0, 0), at(tip, -w), at(tip, w)]);
    box([at(tip, -w), at(e, -w), at(e, w), at(tip, w)]);
    box([at(e, -w), at(len, -w * 0.6), at(len, w * 0.6), at(e, w)]);
  };

  // the child's cat: round head, two pointed ears, whiskers, big smile, oval body, curly tail, four stick legs
  const catDrawing = (cx: number, cy: number, s: number) => {
    const at = (a: [number, number][]): P[] => a.map(([x, y]): P => [cx + x * s, cy + y * s]);
    const oval = (x: number, y: number, rx: number, ry: number): P[] => ell(cx + x * s, cy + y * s, rx * s, ry * s, 0, 24);
    k.tube(at([[50, 104], [84, 110], [104, 90], [94, 68], [80, 74]]), [5 * s, 4 * s, 4 * s], C.mustard, 1.4);
    [[-30, 120, -32, 150], [-12, 124, -12, 152], [12, 124, 12, 152], [30, 120, 32, 150]].forEach(([a, b, c, d]) => k.tube(at([[a, b], [c, d]]), [5 * s, 4.5 * s], C.mustard, 1.4));
    const body = oval(0, 92, 56, 40); S(body, C.mustard); L([...body, body[0]], 2);
    [1, -1].forEach((m) => { const ear = at([[m * 40, -14], [m * 50, -66], [m * 12, -36]]); S(ear, C.mustard); box(ear, 1.8); S(at([[m * 36, -18], [m * 44, -52], [m * 22, -34]]), C.blush); });
    const head = oval(0, 0, 52, 42); S(head, C.mustard); L([...head, head[0]], 2);
    S(oval(-18, -6, 5, 6), C.dark); S(oval(18, -6, 5, 6), C.dark);
    S(at([[-6, 6], [6, 6], [0, 12]]), C.tomato);
    S(oval(-30, 14, 8, 5), C.blush); S(oval(30, 14, 8, 5), C.blush);
    const mouth = sm(at([[-28, 14], [0, 22], [28, 14], [18, 34], [0, 42], [-18, 34]])); S(mouth, C.red); L(sm(at([[-28, 14], [0, 22], [28, 14]]), false), 2);
    [[-34, 6, -74, 0], [-34, 14, -72, 18], [34, 6, 74, 0], [34, 14, 72, 18]].forEach(([a, b, c, d]) => L(at([[a, b], [c, d]]), 1.4));
    L(at([[-8, -40], [-4, -30]]), 1.6); L(at([[8, -40], [4, -30]]), 1.6);
  };

  // ── the room ───────────────────────────────────────────────────────────
  k.wall();
  k.window(40, 70, "day", C.tile);
  k.floor(740);
  if (st === "done") { // the cat drawing, pinned on the wall between the two heads
    S(rect(560, 232, 180, 186), C.white); box([[560, 232], [740, 232], [740, 418], [560, 418]]);
    catDrawing(650, 296, 0.66);
    S(ell(580, 246, 6, 6, 0, 10), C.tomato); S(ell(720, 246, 6, 6, 0, 10), C.tomato);
  }

  // ── the people, sitting behind the table, on stools; the legs show under it ──
  // Two passes, split at the table's lower edge: when the child slumps, only the upper half moves down.
  const dad = { x: 420, y: 362, look: -1 as const, legs: "none" as const, mood: (st === "look" ? "unsure" : st === "found" || st === "cat" ? "happy" : "smile") as ParentMood };
  const kid = { x: 800, y: st === "slump" ? 610 : 520, legs: "none" as const, mood: (st === "slump" ? "cross" : st === "look" ? "oh" : "happy") as ChildMood };
  k.seat(424, 738, 216, 896, woodD); k.seat(kid.x, 738, 172, 896, woodD);
  k.clip(rect(-20, 730, W + 40, 300), () => { k.parent({ ...dad, legs: "sit" }); k.child({ ...kid, y: 520, legs: "sit" }); });
  k.clip(rect(-20, -20, W + 40, 750), () => { k.parent(dad); k.child(kid); });

  // ── the empty chair at the far left, facing the table ────────────────
  S(rect(46, 502, 16, 240), woodD); S(rect(158, 502, 16, 240), woodD); S(rect(62, 548, 108, 12), woodD);
  S(rect(40, 480, 140, 22), wood); box([[40, 480], [180, 480], [180, 502], [40, 502]]);
  S(rect(36, 720, 148, 20), wood); S(rect(40, 740, 140, 8), woodD); box([[36, 720], [184, 720], [184, 740], [36, 740]]);
  S(rect(48, 748, 16, 172), woodD); S(rect(156, 748, 16, 172), woodD);

  // ── the table, seen from the front: a flat slab with no deep top, two legs to the floor ──
  k.shadow(630, 914, 800, C.floorD);
  S(rect(230, 730, 34, 180), woodD); S(rect(996, 730, 34, 180), woodD);
  box([[230, 730], [264, 730], [264, 910], [230, 910]]); box([[996, 730], [1030, 730], [1030, 910], [996, 910]]);
  S(rect(200, 690, 860, 40), wood);
  D([222, 702], [1036, 702], 6, woodL);
  box([[200, 690], [1060, 690], [1060, 730], [200, 730]]);

  // ── the exercise book: lies open on the table between them, low profile, never upright ──
  S(sm([[530, 680], [610, 692], [690, 680], [688, 692], [610, 696], [532, 692]]), C.teal); // dark teal cover edge
  const leftWing: P[] = [[610, 650], [590, 641], [560, 645], [536, 660], [530, 676], [604, 684]];
  const rightWing: P[] = [[610, 650], [630, 641], [660, 645], [684, 660], [690, 676], [616, 684]];
  S(sm(leftWing), C.white); S(sm(rightWing), C.white);
  L(sm([[530, 676], [536, 660], [560, 645], [590, 641], [610, 650]], false), 1.8);
  L(sm([[610, 650], [630, 641], [660, 645], [684, 660], [690, 676]], false), 1.8);
  L([[610, 650], [610, 686]], 1.4, mix(C.shade, C.dark, 0.3));
  if (st === "look") { // the near page lifted at its outer corner
    const flap = sm([[682, 672], [688, 640], [704, 604], [716, 610], [704, 652], [698, 676]]);
    S(flap, mix(C.white, C.shade, 0.25)); L([...flap, flap[0]], 1.8);
  }
  if (st === "done") { // a few plain pencil dashes, no numbers
    L([[548, 662], [574, 660]], 2.4); L([[556, 674], [580, 672]], 2.4); L([[648, 662], [672, 660]], 2.4); L([[642, 674], [668, 672]], 2.4);
  }

  // ── the glass of milk on the table, three-quarters full ──────────────
  S(rect(960, 590, 50, 102), mix(C.tile, C.white, 0.7));
  S(rect(960, 616, 50, 76), C.white); S(rect(960, 676, 50, 16), mix(C.white, C.shade, 0.5));
  L([[960, 616], [1010, 616]], 1.6);
  box([[960, 590], [1010, 590], [1010, 692], [960, 692]]);

  // ── the pencil lying on the table, left of the cat sheet ───────────────
  if (st === "cat" || st === "done") pencil([206, 694], 1, 0, 130);

  // ── arms: in front of the table, resting on it or doing the job ──────
  const childHand = (side: 1 | -1, to: P, elbow: "out" | "in" | "up" | "down") => {
    const { wrist, ang } = reach([kid.x + side * 55, kid.y + 104], to, 62, 56, elbow, side);
    k.hand(wrist, ang, "grip", 0.92, side > 0 ? 1 : -1);
  };
  if (st === "slump") {
    // forearms folded on the table top, the chin just above them; the upper arms are behind the table
    k.tube(pts([[738, 686], [760, 681], [782, 679]]), [11, 10, 9], C.skin, 1.6);
    k.tube(pts([[862, 686], [840, 681], [818, 679]]), [11, 10, 9], C.skin, 1.6);
    k.tube(pts([[736, 688], [752, 684]]), [13, 12], C.white, 1.4); // short sleeves, so the child stays dressed
    k.tube(pts([[864, 688], [848, 684]]), [13, 12], C.white, 1.4);
    k.hand([782, 679], Math.atan2(-7, 44) + Math.PI / 2, "flat", 0.92, 1);
    k.hand([818, 679], Math.atan2(7, -44) + Math.PI / 2, "flat", 0.92, -1);
    k.parentArm(dad, -1, { to: [212, 606], hand: "open", elbow: "down" });
    k.parentArm(dad, 1, { to: [490, 684], hand: "flat", elbow: "in" });
  } else if (st === "look") {
    k.childArm(kid, -1, { to: [702, 652], hand: "grip", elbow: "down" }); // lifts the near page
    k.childArm(kid, 1, { to: [902, 684], hand: "rest", elbow: "out" });
    k.parentArm(dad, -1, { to: [370, 684], hand: "flat" });
    k.parentArm(dad, 1, { to: [574, 580], hand: "point", elbow: "down", turn: 30 }); // points at the book, stops short of it
  } else if (st === "found") {
    pencil([946, 366], -0.32, 0.95, 196); // drawn before the hand, so the fingers close over its middle
    k.childArm(kid, 1, { to: [902, 520], hand: "grip", elbow: "out" });
    k.childArm(kid, -1, { to: [772, 684], hand: "rest", elbow: "out" });
    k.parentArm(dad, -1, { to: [370, 684], hand: "flat" });
    k.parentArm(dad, 1, { to: [490, 684], hand: "flat", elbow: "in" });
  } else if (st === "cat") {
    k.childArm(kid, -1, { to: [696, 606], hand: "grip", elbow: "out" }); // arms go behind the sheet
    k.childArm(kid, 1, { to: [904, 606], hand: "grip", elbow: "out" });
    S(rect(692, 580, 216, 180), C.white); box([[692, 580], [908, 580], [908, 760], [692, 760]]); // the sheet, held up
    catDrawing(800, 640, 0.75);
    childHand(-1, [696, 606], "out"); // hands in front of the sheet's edges
    childHand(1, [904, 606], "out");
    k.parentArm(dad, -1, { to: [370, 684], hand: "flat" });
    k.parentArm(dad, 1, { to: [490, 684], hand: "flat", elbow: "in" });
  } else {
    k.childArm(kid, 1, { to: [884, 504], hand: "open", elbow: "out" }); // one arm up
    k.childArm(kid, -1, { to: [766, 684], hand: "rest", elbow: "out" });
    k.parentArm(dad, -1, { to: [370, 684], hand: "flat" });
    k.parentArm(dad, 1, { to: [490, 684], hand: "flat", elbow: "in" });
  }
});
