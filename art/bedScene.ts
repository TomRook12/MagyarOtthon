// BED · "Getting into bed" (track bed-time). Characters come from cast.ts. Round 2: the bed is in the foreground on the right.
import { ell, film, mix, PAL as C, PYJAMAS, rect, sm, type Kit } from "./cast";

const TEDDY = mix(C.hairA, C.floorD, 0.35);
const MUZZLE = mix(TEDDY, C.white, 0.45);
const SHEET = C.white;
const SHEET2 = mix(C.white, C.shade, 0.5); // the sheet on the mattress top, a little greyer than the pillow
const BLANKET = C.mustard;
const FRAME = mix(C.hairA, C.floorD, 0.12);
const DARKWALL = mix(C.board, C.night, 0.45);

// the teddy's head alone: centre (cx, hc), scale s. Used standing, and on the pillow.
const teddyHead = (k: Kit, cx: number, hc: number, s: number) => {
  const { S, L } = k;
  S(ell(cx - 36 * s, hc - 36 * s, 14 * s, 14 * s), TEDDY); S(ell(cx + 36 * s, hc - 36 * s, 14 * s, 14 * s), TEDDY); // ears
  S(ell(cx, hc, 46 * s, 40 * s), TEDDY); L(ell(cx, hc, 46 * s, 40 * s, 0, 22).slice(3, 19), 1.7); // head
  S(ell(cx, hc + 16 * s, 20 * s, 15 * s), MUZZLE);
  S(ell(cx, hc + 9 * s, 5 * s, 4 * s), C.dark);
  S(ell(cx - 16 * s, hc - 10 * s, 4 * s, 4.6 * s), C.dark); S(ell(cx + 16 * s, hc - 10 * s, 4 * s, 4.6 * s), C.dark);
};

// a standing brown teddy, feet on `base`; about 132 wide and 190 tall at s = 1
const teddy = (k: Kit, cx: number, base: number, s: number) => {
  const { S, L } = k, Y = (d: number) => base - d * s;
  S(ell(cx - 28 * s, Y(9), 20 * s, 10 * s), TEDDY); S(ell(cx + 28 * s, Y(9), 20 * s, 10 * s), TEDDY); // feet
  S(ell(cx, Y(62), 50 * s, 58 * s), TEDDY); L(ell(cx, Y(62), 50 * s, 58 * s, 0, 22).slice(4, 18), 1.7); // body
  S(ell(cx - 60 * s, Y(72), 14 * s, 26 * s), TEDDY); S(ell(cx + 60 * s, Y(72), 14 * s, 26 * s), TEDDY); // arms
  teddyHead(k, cx, Y(150), s);
};

export const bedScene = film("Bed time", ["refuse", "bounce", "teddy", "tucked", "asleep"], (k: Kit, st) => {
  const { S, L } = k;
  const dim = st === "asleep";

  // ── the room: wall, floor, window, night light ─────────────────────────
  k.wall(dim ? DARKWALL : C.board);
  k.floor(740, dim ? mix(C.floor, C.night, 0.3) : C.floor, dim ? mix(C.floorD, C.night, 0.3) : C.floorD);
  k.window(800, 214, "night", C.tomato);
  if (dim) S(sm([[810, 486], [1030, 486], [1050, 700], [740, 700]]), mix(DARKWALL, C.moon, 0.45)); // moonlight on the wall above the bed

  // night light on its shelf, top left; no glow when asleep
  if (!dim) S(ell(132, 150, 130, 96), mix(C.board, C.moon, 0.7));
  S(rect(40, 240, 210, 16), C.hairA); L([[40, 256], [250, 256]], 2);
  S(sm([[108, 240], [114, 206], [122, 198], [148, 198], [156, 206], [162, 240]]), C.teal); L([[114, 206], [122, 198], [148, 198], [156, 206]], 1.6);
  S(sm([[66, 190], [88, 118], [128, 98], [162, 98], [196, 118], [214, 190]]), dim ? mix(C.mustard, DARKWALL, 0.45) : C.mustard);
  L([[66, 190], [88, 118], [128, 98], [162, 98], [196, 118], [214, 190]], 1.9); L([[66, 190], [214, 190]], 2);

  k.rug(340, 872, 640, 170, C.teal);

  // ── the bed: foreground, right. Feet on the floor at y 900, mattress top at y 700, headboard at the right end.
  // mum: the blanket pulled up over the body (tucked, asleep); otherwise folded back at the foot end.
  const bed = (mum: boolean) => {
    S(rect(590, 700, 420, 14), SHEET2); L([[590, 700], [1010, 700]], 2); // sheet along the top of the mattress
    S(rect(590, 714, 420, 28), mix(SHEET, C.shade, 0.6)); L([[590, 742], [1010, 742]], 1.4); // mattress edge
    S(rect(590, 742, 420, 22), FRAME); L([[590, 764], [1010, 764]], 1.6); // frame
    S(rect(598, 764, 22, 136), C.hairA); S(rect(978, 764, 22, 136), C.hairA); // legs to the floor at y 900
    S(sm([[1010, 900], [1010, 546], [1022, 524], [1040, 518], [1058, 528], [1062, 548], [1062, 900]]), C.hairA); // solid headboard
    L([[1010, 546], [1022, 524], [1040, 518], [1058, 528], [1062, 548]], 2); L([[1010, 900], [1010, 546]], 2);
    S(sm([[770, 646], [796, 626], [900, 620], [976, 624], [1000, 644], [1002, 688], [982, 704], [790, 706], [770, 690]]), C.white); // plump pillow
    L([[770, 646], [796, 626], [900, 620], [976, 624], [1000, 644], [1002, 688], [982, 704], [790, 706], [770, 690]], 1.8);
    L([[812, 690], [900, 680], [980, 690]], 1.1, mix(C.white, C.dark, 0.3));
    if (mum) {
      S(sm([[560, 700], [566, 650], [600, 616], [660, 604], [740, 600], [820, 604], [866, 620], [884, 654], [872, 700]]), BLANKET); // pulled up over the whole body
      S(sm([[846, 622], [866, 620], [884, 654], [870, 662], [858, 642]]), SHEET); // the top turned over at the chin
      L([[566, 650], [600, 616], [660, 604], [740, 600], [820, 604], [866, 620], [884, 654]], 2.2);
      [660, 740].forEach((x) => L([[x, 606], [x + 2, 692]], 1.2, mix(BLANKET, C.dark, 0.35)));
    } else {
      S(sm([[586, 700], [584, 654], [598, 626], [690, 618], [772, 622], [780, 700]]), BLANKET); // thick blanket lying on the mattress, folded back at the foot
      S(sm([[598, 628], [690, 620], [772, 624], [776, 644], [690, 640], [600, 650]]), SHEET); // the turned-back cuff, showing the lining
      L([[600, 650], [690, 640], [776, 644]], 1.6); // the fold
      S(sm([[578, 698], [576, 722], [580, 756], [600, 758], [598, 718], [598, 698]]), BLANKET); // a corner hanging over the front of the bed
      S(sm([[616, 664], [652, 662], [654, 692], [618, 694]]), C.tomato); S(sm([[700, 664], [738, 666], [736, 694], [702, 692]]), C.teal); // two patches
      L([[616, 664], [652, 662], [654, 692], [618, 694]], 1.3); L([[700, 664], [738, 666], [736, 694], [702, 692]], 1.3);
      L([[584, 654], [598, 626], [690, 618], [772, 622], [780, 700]], 2); L([[578, 698], [576, 722], [580, 756], [600, 758]], 1.6);
    }
  };

  // ── the rest of each picture ─────────────────────────────────────────────
  if (st === "refuse") {
    teddy(k, 120, 880, 1); // far left, on the rug, whole
    bed(false);
    k.parent({ x: 310, y: 300, look: -1, mood: "smile", legs: "stand", left: { to: [236, 600], hand: "fist", elbow: "out" }, right: { to: [548, 352], hand: "point", elbow: "down", turn: 22 } });
    k.shadow(506, 910, 170, C.teal);
    k.child({ x: 500, y: 520, mood: "cross", outfit: PYJAMAS, legs: "stand" });
    k.foldedArms({ x: 500, y: 520, mood: "cross", outfit: PYJAMAS });
    k.childHead(500, 520, "cross");
  } else if (st === "bounce") {
    teddy(k, 120, 880, 1);
    bed(false);
    k.parent({ x: 310, y: 300, look: -1, mood: "happy", legs: "stand", left: { to: [236, 600], hand: "fist", elbow: "out" }, right: { to: [384, 600], hand: "fist", elbow: "out" } });
    k.shadow(780, 704, 130, C.shade); // the child's shadow on the mattress
    k.child({ x: 780, y: 301, mood: "happy", outfit: PYJAMAS, legs: "sit", left: { to: [706, 266], hand: "open" }, right: { to: [854, 266], hand: "open" } });
    [[700, 470, 682, 462], [704, 508, 684, 504], [700, 546, 682, 548]].forEach(([a, b, c, d]) => L([[a, b], [c, d]], 2.4)); // motion lines
  } else if (st === "teddy") {
    bed(false);
    k.parent({ x: 250, y: 300, look: -1, mood: "smile", legs: "stand", left: { to: [174, 600], hand: "fist", elbow: "out" }, right: { to: [322, 612], hand: "rest", elbow: "out" } });
    const o = { x: 500, y: 520, mood: "smile" as const, outfit: PYJAMAS };
    k.shadow(506, 910, 170, C.teal);
    k.child({ ...o, legs: "stand" });
    teddy(k, 500, 772, 0.62); // held against the chest
    k.childArm(o, -1, { to: [462, 706], hand: "grip" });
    k.childArm(o, 1, { to: [538, 706], hand: "grip" });
  } else if (st === "tucked") {
    const pa = { x: 660, y: 330, look: -1 as const, mood: "smile" as const, legs: "none" as const };
    k.parent(pa); // behind the bed: drawn before it, leaning down
    k.clip(rect(-20, 720, 1120, 300), () => k.parent({ ...pa, x: 698, y: 300, legs: "stand" })); // the legs, seen under the bed, clear of its end
    bed(true);
    k.childHead(938, 592, "smile");
    teddyHead(k, 806, 620, 0.85);
    k.parentArm(pa, 1, { to: [735, 602], hand: "grip", elbow: "out" }); // one hand on the blanket, in front
  } else {
    k.parent({ x: 330, y: 300, look: -1, mood: "smile", legs: "stand", left: { to: [262, 610], hand: "rest", elbow: "out" }, right: { to: [398, 610], hand: "rest", elbow: "out" } });
    bed(true);
    k.childHead(938, 592, "asleep");
    teddyHead(k, 806, 620, 0.85);
  }
});
