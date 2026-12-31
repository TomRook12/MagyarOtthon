// PROPS · every thing in the pictures that is not a person or a room, shared by all the scenes.
// Look at sheet.webp first. A new thing goes here and onto propSheet.ts, never into a scene file.
//
// Each prop is drawn where its scene first needed it; at() moves it from that anchor to (x, y) and
// scales it by s. Draw order matters: person, then the thing, then the arm that holds it.
import { ell, limb, mix, PAL as C, rect, sm, type Kit } from "./cast";
import type { P } from "./core";

const at = (k: Kit, ox: number, oy: number, x: number, y: number, s: number, draw: () => void) => k.place(x - ox * s, y - oy * s, s, draw);

// ── FURNITURE ──

const LT = mix(C.teal, C.tile, 0.45), LT2 = mix(C.teal, C.tile, 0.3); // the sofa, and its darker arm
// A two-seat sofa, 375 wide. x: its left edge. y: the floor. Draw a person hiding behind it first.
export const sofa = (k: Kit, x = 700, y = 900, s = 1) => at(k, 700, 900, x, y, s, () => {
  const { S, L, box } = k;
    S(sm([[712, 520], [1062, 520], [1075, 540], [1075, 700], [700, 700], [700, 540]]), LT); // back
    S(rect(700, 690, 375, 182), LT);                                                       // body
    S(sm([[700, 600], [732, 596], [748, 616], [748, 880], [700, 880]]), LT2);               // the one rounded armrest
    S(sm([[752, 680], [892, 680], [898, 700], [898, 784], [752, 784]]), mix(LT, C.white, 0.14));
    S(sm([[904, 680], [1046, 680], [1054, 700], [1054, 784], [904, 784]]), mix(LT, C.white, 0.14));
    S(rect(712, 872, 22, 28), C.dark); S(rect(1036, 872, 22, 28), C.dark);
    L(sm([[700, 700], [700, 540], [712, 520], [1062, 520], [1075, 540], [1075, 700]], false), 1.8);
    L(sm([[700, 600], [732, 596], [748, 616], [748, 690]], false), 1.6);
    L(sm([[752, 680], [892, 680], [898, 700], [898, 784], [752, 784], [746, 700]]), 1.5);
    L(sm([[904, 680], [1046, 680], [1054, 700], [1054, 784], [904, 784], [900, 700]]), 1.5);
    box([[700, 690], [1075, 690], [1075, 872], [700, 872]], 1.6, false);
});

const WOOD = mix(C.hairA, C.floorD, 0.45), WOOD_D = mix(WOOD, C.dark, 0.35), TOP = mix(C.floor, C.white, 0.45);
// The family table from the front. x: its left edge. w: its width. top: the height hands and things rest at.
// apron: the depth of wood under the top. foot: the floor. The floor shows below `tableUnder`, so legs must too.
export const tableUnder = (o: { top?: number; apron?: number }) => (o.top ?? 616) + 32 + (o.apron ?? 52);
export const table = (k: Kit, o: { x?: number; w?: number; top?: number; apron?: number; foot?: number } = {}) => {
  const { S, L, D } = k, { x = 210, w = 760, top = 616, apron = 52, foot = 902 } = o, r = x + w, under = tableUnder(o), low = top + 34;
  S(rect(r - 62, under, 34, foot - under), WOOD_D); S(rect(x + 20, under, 34, foot - under), WOOD_D);
  [x + 20, x + 54, r - 62, r - 28].forEach((q) => L([[q, under], [q, foot]], 1.6));
  S(rect(x + 12, low, w - 20, apron), WOOD); L([[x + 12, low], [r - 8, low]], 2);
  if (apron > 40) { D([x + 90, low + 20], [x + 230, low + 20], 8, WOOD_D); D([x + 390, low + 34], [x + 590, low + 34], 8, WOOD_D); }
  S(rect(x, top, w, 38), TOP);
  L([[x, top], [r, top]], 2.1); L([[x, top + 38], [r, top + 38]], 2.1); L([[x, top], [x, top + 38]], 2.1); L([[r, top], [r, top + 38]], 2.1);
  D([x + 90, top + 16], [x + 350, top + 16], 7, mix(TOP, C.dark, 0.2));
};

const CHAIR = mix(C.hairA, C.mustard, 0.42), CHAIR_D = mix(C.hairA, C.dark, 0.25);
// A wooden chair from the front. x: its middle. top, seat, foot: the heights of its back, seat and floor.
// Someone sitting on it is drawn after it; at a table make w at least 160, so its legs clear theirs.
export const chair = (k: Kit, x: number, o: { top?: number; seat?: number; foot?: number; w?: number } = {}) => {
  const { S, box } = k, { top = 480, seat = 720, foot = 920, w = 148 } = o, l = x - w / 2, r = x + w / 2;
  S(rect(l + 10, top + 22, 16, seat - top), CHAIR_D); S(rect(r - 26, top + 22, 16, seat - top), CHAIR_D); S(rect(l + 26, top + 68, w - 40, 12), CHAIR_D);
  const bar = rect(l + 4, top, w - 8, 22), sit = rect(l, seat, w, 20);
  S(bar, CHAIR); box(bar); S(sit, CHAIR); S(rect(l + 4, seat + 20, w - 8, 8), CHAIR_D); box(sit);
  S(rect(l + 12, seat + 28, 16, foot - seat - 28), CHAIR_D); S(rect(r - 28, seat + 28, 16, foot - seat - 28), CHAIR_D);
};

const SHEET = C.white, SHEET_D = mix(C.white, C.shade, 0.5), BLANKET = C.mustard, FRAME = mix(C.hairA, C.floorD, 0.12);
// The child's bed, headboard on the right. cover: "up" over someone lying in it, "folded" back at the foot,
// or "made" with a blue blanket. w: the mattress; only a made bed can be shorter than 420.
// x: the right edge. y: the floor. The mattress is 200 above the floor, and the floor shows below 136.
export const bed = (k: Kit, cover: "up" | "folded" | "made", w = 420, x = 1062, y = 900, s = 1) => at(k, 1062, 900, x, y, s, () => {
  const { S, L, clip } = k, l = 1010 - w;
    S(rect(l, 700, w, 14), SHEET_D); L([[l, 700], [1010, 700]], 2); // sheet along the top of the mattress
    S(rect(l, 714, w, 28), mix(SHEET, C.shade, 0.6)); L([[l, 742], [1010, 742]], 1.4); // mattress edge
    S(rect(l, 742, w, 22), FRAME); L([[l, 764], [1010, 764]], 1.6); // frame
    S(rect(l + 8, 764, 22, 136), C.hairA); S(rect(978, 764, 22, 136), C.hairA); // legs to the floor at y 900
    S(sm([[1010, 900], [1010, 546], [1022, 524], [1040, 518], [1058, 528], [1062, 548], [1062, 900]]), C.hairA); // solid headboard
    L([[1010, 546], [1022, 524], [1040, 518], [1058, 528], [1062, 548]], 2); L([[1010, 900], [1010, 546]], 2);
    if (cover === "made") {
      const o: P[] = [[l + 16, 698], [1004, 698], [1006, 754]], hem: P[] = [];
      for (let q = 1006, i = 0; q > l + 30; q -= 28, i++) hem.push([q, i % 2 ? 770 : 755]);
      hem.push([l + 16, 754]);
      const sheet = [...o, ...hem]; S(sheet, C.jumper); clip(sheet, () => S(rect(l + 10, 698, w, 16), C.shade)); L([...hem].reverse(), 1.6);
      S(sm([[918, 690], [938, 666], [978, 660], [1002, 672], [1004, 698], [982, 710], [938, 712], [920, 704]]), SHEET); L([[922, 698], [938, 670], [978, 664], [1002, 676]], 1.4);
      return;
    }
    S(sm([[770, 646], [796, 626], [900, 620], [976, 624], [1000, 644], [1002, 688], [982, 704], [790, 706], [770, 690]]), C.white); // plump pillow
    L([[770, 646], [796, 626], [900, 620], [976, 624], [1000, 644], [1002, 688], [982, 704], [790, 706], [770, 690]], 1.8);
    L([[812, 690], [900, 680], [980, 690]], 1.1, mix(C.white, C.dark, 0.3));
    if (cover === "up") {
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
});

// A low wooden stool, 200 wide, seat 190 above the floor. x: its middle. y: the floor.
export const stool = (k: Kit, x = 160, y = 890, s = 1) => at(k, 160, 890, x, y, s, () => {
  const { S, L } = k;
  S(rect(78, 724, 18, 166), C.hairA); S(rect(224, 724, 18, 166), C.hairA);
  S(rect(96, 796, 136, 12), C.hairA);                                        // stretcher
  S(rect(60, 700, 200, 24), C.hairA); L([[60, 700], [260, 700]], 2); L([[60, 724], [260, 724]], 1.6);
});

// A wall shelf, 178 wide. x: its left end. y: its top.
export const shelf = (k: Kit, x = 884, y = 268, s = 1) => at(k, 884, 268, x, y, s, () => {
  const { S, L } = k;
  S(rect(884, 268, 178, 16), C.hairA); L([[884, 285], [1062, 284]], 2);
});


// ── BATHROOM ──

// The green shampoo bottle, upright. x: its middle. y: what it stands on.
export const shampoo = (k: Kit, x = 935, y = 266, s = 1) => at(k, 935, 266, x, y, s, () => {
  const { S, L } = k;
  S(sm([[912, 266], [906, 226], [910, 196], [926, 184], [946, 184], [960, 196], [964, 226], [958, 266]]), C.leaf); S(rect(925, 164, 20, 22), C.white); S(rect(914, 214, 42, 28), C.white); L([[912, 266], [906, 226], [910, 196], [926, 184]], 1.8); L([[919, 163], [952, 161], [960, 170]], 3);
});

// The same bottle tipped over, a drop falling. (bx, by): its middle. Draw the hand after it.
export const shampooPouring = (k: Kit, bx: number, by: number) => {
  const { S, L } = k;
    const B = (x: number, y: number): P => { const a = -2.0; return [bx + x * Math.cos(a) - y * Math.sin(a), by + x * Math.sin(a) + y * Math.cos(a)]; };
    S(sm([B(-26, 44), B(-28, 0), B(-24, -34), B(-10, -46), B(10, -46), B(24, -34), B(28, 0), B(26, 44)]), C.leaf); S([B(-9, -44), B(9, -44), B(9, -62), B(-9, -62)], C.white); S([B(-19, -26), B(19, -26), B(19, 2), B(-19, 2)], C.white);
    L([B(-26, 44), B(-28, 0), B(-24, -34), B(-10, -46)], 2); L([B(10, -46), B(24, -34), B(28, 0), B(26, 44), B(-26, 44)], 2); L([B(-9, -46), B(-9, -62), B(9, -62), B(9, -46)], 1.7);
    const d = B(0, -66); S(sm([[d[0], d[1]], [d[0] + 7, d[1] + 18], [d[0], d[1] + 28], [d[0] - 7, d[1] + 18]]), C.white); L([[d[0] - 8, d[1] + 17], [d[0] - 1, d[1] + 29], [d[0] + 8, d[1] + 17], [d[0], d[1] + 1]], 1.6);
};

// Two bars of soap, stacked. x: their left edge. y: what they lie on.
export const soaps = (k: Kit, x = 986, y = 268, s = 1) => at(k, 986, 268, x, y, s, () => {
  const { S, L } = k;
  S(rect(986, 244, 58, 24), C.pink); S(rect(994, 222, 46, 22), C.mustard); L([[986, 244], [1044, 243], [1044, 266]], 1.6); L([[994, 243], [994, 222], [1040, 221]], 1.6);
});

// A striped towel on its hook. (x, y): the hook.
export const towel = (k: Kit, x = 406, y = 312, s = 1) => at(k, 406, 312, x, y, s, () => {
  const { S, L } = k;
  S(sm([[392, 318], [420, 316], [442, 350], [450, 440], [446, 556], [410, 562], [368, 556], [362, 440], [370, 350]]), C.white);
  [390, 424, 520].forEach((y) => S([[366, y], [448, y - 2], [448, y + 13], [366, y + 15]], C.tomato));
  L([[370, 350], [362, 440], [368, 556], [410, 562], [446, 556]], 2); L([[404, 330], [400, 450], [404, 550]], 1.4); S(ell(406, 312, 9, 9, 0, 12), C.dark);
});

// The bath mat, 356 wide. (x, y): its middle.
export const bathMat = (k: Kit, x = 244, y = 895, s = 1) => at(k, 244, 895, x, y, s, () => {
  const { S, L } = k;
  S(sm([[70, 878], [120, 850], [360, 848], [420, 872], [400, 922], [330, 940], [130, 940], [66, 914]]), C.teal); S(sm([[108, 882], [150, 868], [340, 866], [380, 882], [360, 910], [310, 920], [150, 920], [106, 906]]), mix(C.teal, C.tile, 0.55));
  L([[70, 878], [120, 850], [360, 848], [420, 872]], 1.8);
});

// One soap bubble in the foam.
export const bubble = (k: Kit, x: number, y: number, r: number) => { const { S, L } = k; S(ell(x, y, r, r * 0.96), C.white); S(ell(x + r * 0.22, y + r * 0.3, r * 0.62, r * 0.5), "#eadfca"); S(ell(x - r * 0.1, y - r * 0.02, r * 0.72, r * 0.68), C.white); L(sm([[x - r * 0.9, y + r * 0.2], [x - r * 0.72, y - r * 0.66], [x, y - r], [x + r * 0.74, y - r * 0.62]], false), 1.5); };
// Foam: a list of bubbles, [x, y, radius].
export const foam = (k: Kit, xs: [number, number, number][]) => xs.forEach(([x, y, r]) => bubble(k, x, y, r));
// The yellow duck, facing right, 140 wide. (x, y): the middle of its body.
export const duck = (k: Kit, x: number, y: number) => {
  const { S, L } = k;
    S(sm([[x - 56, y - 8], [x - 30, y - 18], [x + 8, y - 20], [x + 26, y - 30], [x + 48, y - 14], [x + 50, y + 14], [x + 26, y + 32], [x - 22, y + 32], [x - 46, y + 16], [x - 66, y - 24]]), C.mustard);
    S(ell(x + 28, y - 44, 26, 25), C.mustard); S(sm([[x + 48, y - 50], [x + 74, y - 46], [x + 70, y - 36], [x + 50, y - 34]]), C.tomato); S(ell(x + 36, y - 50, 3.6, 4.4), C.dark); S(sm([[x - 28, y - 4], [x + 4, y - 8], [x + 14, y + 6], [x - 6, y + 18], [x - 26, y + 12]]), mix(C.mustard, C.tomato, 0.28));
    L([[x - 66, y - 24], [x - 46, y + 16], [x - 22, y + 32]], 2); L([[x - 66, y - 24], [x - 30, y - 18], [x + 4, y - 22], [x + 2, y - 46], [x + 14, y - 66], [x + 36, y - 69], [x + 52, y - 56]], 2); L([[x + 50, y - 41], [x + 70, y - 42]], 1.3); L([[x - 26, y + 12], [x - 6, y + 18], [x + 14, y + 6]], 1.5);
  };

// The bath on its four gold feet, 550 wide. x: its middle. y: the floor. Whoever is in or behind it is drawn first.
export const tub = (k: Kit, x = 734, y = 886, s = 1) => at(k, 734, 886, x, y, s, () => {
  const { S, L, D } = k;
  [[572, 832], [884, 832]].forEach(([x, y]) => { S(sm([[x - 26, y - 6], [x + 30, y - 6], [x + 26, y + 20], [x + 34, y + 44], [x + 24, y + 54], [x - 20, y + 54], [x - 30, y + 44], [x - 18, y + 22]]), C.mustard); L([[x - 24, y + 4], [x - 18, y + 22], [x - 30, y + 44], [x - 20, y + 54], [x + 24, y + 54], [x + 34, y + 44]], 1.9); });
  S(sm([[470, 884], [560, 872], [900, 872], [1010, 884], [960, 902], [700, 908], [520, 902]]), mix(C.floorD, C.dark, 0.25));
  [[572, 832], [884, 832]].forEach(([x, y]) => S(sm([[x - 18, y + 22], [x + 26, y + 20], [x + 34, y + 44], [x + 24, y + 54], [x - 20, y + 54], [x - 30, y + 44]]), C.mustard));
  const tub: P[] = sm([[474, 612], [484, 700], [512, 778], [556, 826], [620, 846], [840, 846], [908, 826], [956, 778], [982, 700], [994, 612]], false);
  S(tub, C.white); S([...sm([[994, 612], [982, 700], [956, 778], [908, 826], [840, 846], [740, 846]], false), ...sm([[740, 846], [850, 812], [910, 740], [934, 612]], false)], C.shade);
  const rim: P[] = [...Array.from({ length: 13 }, (_, i): P => { const a = Math.PI / 2 + (i / 12) * Math.PI; return [466 + Math.cos(a) * 18, 608 + Math.sin(a) * 18]; }), ...Array.from({ length: 13 }, (_, i): P => { const a = -Math.PI / 2 + (i / 12) * Math.PI; return [1002 + Math.cos(a) * 18, 608 + Math.sin(a) * 18]; })];
  D([520, 660], [560, 790], 40, "#ffffff"); D([700, 832], [880, 806], 26, mix(C.shade, C.dark, 0.18));
  S(rim, C.white); D([520, 618], [980, 618], 9, C.shade);
  L([[474, 628], [484, 700], [512, 778], [556, 826], [620, 846], [840, 846], [908, 826], [956, 778], [982, 700], [992, 628]], 2.4); L(rim.slice(0, 13), 2.1); L(rim.slice(13), 2.1); L([[466, 590], [734, 589], [1002, 590]], 2.1); L([[466, 626], [734, 627], [1002, 626]], 2.1);
});

// The bath tap. (x, y): where it stands on the rim.
export const tap = (k: Kit, x = 1010, y = 612, s = 1) => at(k, 1010, 612, x, y, s, () => {
  const { S, L } = k;
  S(limb([[1010, 612], [1012, 520], [990, 492], [962, 506]], [10, 9, 9, 9]), C.mustard); S(limb([[1000, 494], [1002, 472]], [5, 5]), C.mustard); S(limb([[982, 470], [1022, 467]], [6.5, 6.5]), C.tomato); L([[1021, 600], [1023, 516], [994, 482], [956, 498]], 1.8); L([[978, 463], [1026, 460]], 1.5);
});

// The T-shirt and shorts dropped on the floor. (x, y): the middle.
export const clothesHeap = (k: Kit, x = 262, y = 884, s = 1) => at(k, 262, 884, x, y, s, () => {
  const { S, L } = k;
    S(sm([[172, 884], [214, 858], [286, 862], [330, 884], [306, 908], [204, 910]]), C.white); S(sm([[184, 886], [230, 872], [312, 886], [306, 896], [230, 884], [190, 898]]), C.tomato); S(sm([[246, 866], [312, 852], [352, 874], [336, 896], [276, 892]]), C.teal); L([[172, 884], [214, 858], [250, 861]], 1.9); L([[204, 910], [306, 908], [330, 890]], 1.9); L([[250, 864], [312, 852], [352, 874], [336, 896]], 1.9);
});


// ── HALL ──

// The red front door in its frame, 276 wide. open: swung out, with the street behind it and sun on the floor. x: its middle. y: the floor line.
export const frontDoor = (k: Kit, open: boolean, x = 900, y = 742, s = 1) => at(k, 900, 742, x, y, s, () => {
  const { S, L, box } = k;
  S(rect(762, 84, 276, 660), C.white); // frame
  if (open) {
    k.clip(rect(780, 102, 240, 640), () => { // the street, seen through the doorway
      S(rect(780, 102, 240, 640), mix(C.tile, C.white, 0.45)); // sky
      S(ell(992, 168, 34, 34), C.mustard); // sun
      S(rect(782, 300, 104, 180), C.pink); S(rect(886, 252, 90, 228), C.floor); S(rect(976, 330, 60, 150), mix(C.tomato, C.white, 0.3));
      [[800, 330], [912, 290], [912, 340], [912, 390]].forEach(([x, y]) => S(rect(x, y, 22, 26), C.tile));
      S(rect(780, 640, 240, 102), C.shade); box([[780, 640], [1020, 640]], 2, false); // pavement
    });
    const leaf: P[] = [[780, 102], [872, 130], [872, 712], [780, 742]]; // the door, swung out and away
    S(leaf, C.tomato); box(leaf, 2.2); S(ell(858, 420, 7, 7), C.mustard);
    S([[780, 742], [1020, 742], [1060, 812], [740, 812]], mix(C.floor, C.white, 0.35)); // sunlight on the floor
  } else {
    S(rect(780, 102, 240, 640), C.tomato);
    box([[780, 102], [1020, 102], [1020, 742], [780, 742]], 2.2);
    box([[802, 130], [998, 130], [998, 400], [802, 400]], 1.6);
    box([[802, 440], [998, 440], [998, 716], [802, 716]], 1.6);
    S(rect(842, 150, 120, 130), C.white); S(rect(852, 160, 100, 110), C.tile); L([[902, 160], [902, 270]], 1.8);
    S(rect(788, 428, 34, 12), C.mustard); box([[788, 428], [822, 428], [822, 440], [788, 440]], 1.4);
  }
});

// A plain wall clock. (x, y): its middle.
export const clock = (k: Kit, x = 430, y = 160, s = 1) => at(k, 430, 160, x, y, s, () => {
  const { S, L } = k;
  S(ell(430, 160, 52, 52), C.hairA); S(ell(430, 160, 45, 45), C.white); L(ell(430, 160, 52, 52, 0, 26), 2);
  L([[430, 160], [430, 130]], 3); L([[430, 160], [454, 172]], 2.4); S(ell(430, 160, 5, 5), C.dark);
});

const COLLAR = mix(C.mustard, C.dark, 0.25);
// A wall hook, with or without the mustard coat. (x, y): the hook.
export const coatHook = (k: Kit, coatOnIt: boolean, x = 175, y = 186, s = 1) => at(k, 175, 186, x, y, s, () => {
  const { S, L } = k;
  S(ell(175, 186, 9, 9), C.dark); L([[175, 195], [175, 214]], 3);
  if (coatOnIt) {
    // one solid silhouette: shoulders, two hanging sleeves, a full body between them
    const coat: P[] = [[118, 232], [158, 216], [192, 216], [232, 232], [262, 292], [258, 400], [236, 428], [214, 408], [214, 330], [212, 430], [138, 430], [136, 330], [136, 408], [114, 428], [92, 400], [88, 292]];
    S(coat, C.mustard); L(coat.concat([coat[0]]), 2.2);
    S([[150, 220], [175, 246], [200, 220], [196, 232], [175, 254], [154, 232]], COLLAR); L([[150, 220], [175, 246], [200, 220]], 1.8);
    L([[175, 254], [175, 420]], 2);
    S(ell(175, 300, 4.5, 4.5), C.dark); S(ell(175, 350, 4.5, 4.5), C.dark);
  }
});

// One red shoe from the side, 112 by 120 at sc = 1. (ox, oy): its top left.
export const shoe = (k: Kit, ox: number, oy: number, sc: number) => {
    const { S, L } = k;
    const p = (a: number, b: number): P => [ox + a * sc, oy + b * sc];
    const up: P[] = [p(6, 0), p(40, 0), p(46, 60), p(84, 80), p(108, 92), p(112, 108), p(102, 120), p(6, 120)];
    S(sm(up), C.red);
    S([p(6, 100), p(112, 104), p(112, 110), p(102, 120), p(6, 120)], C.white);
    L(up.concat([up[0]]), 2); L([p(6, 100), p(112, 104)], 1.8);
    L([p(46, 40), p(60, 50)], 2); L([p(54, 30), p(68, 40)], 2);
  };
// The blue rucksack. (x0, y0): its top left, under the loop.
export const bag = (k: Kit, x0: number, y0: number, w: number, h: number) => {
    const { S, L } = k;
    const p = (a: number, b: number): P => [x0 + (a / 130) * w, y0 + (b / 120) * h];
    const body = sm([p(12, 0), p(118, 0), p(130, 14), p(130, 108), p(118, 120), p(12, 120), p(0, 108), p(0, 14)]);
    S(body, C.jumper);
    S(sm([p(20, 58), p(110, 58), p(116, 80), p(110, 100), p(20, 100), p(14, 80)]), mix(C.jumper, C.dark, 0.25)); // front pocket
    S(sm([p(24, 44), p(36, 44), p(36, 54), p(24, 54)]), C.mustard); S(sm([p(94, 44), p(106, 44), p(106, 54), p(94, 54)]), C.mustard); // two buckles
    L(body.concat([body[0]]), 2.2); L([p(20, 58), p(110, 58)], 1.6);
    L([p(50, 2), p(54, -12), p(76, -12), p(80, 2)], 3); // loop
  };

// The collar and buttons of the coat, drawn on a child already wearing COAT. (x, y): the child's face.
export const coatTrim = (k: Kit, x: number, y = 520) => at(k, 0, 520, 0, y, 1, () => {
  const { S, L } = k;
    S([[x - 30, 586], [x - 8, 598], [x, 612], [x + 8, 598], [x + 30, 586], [x + 22, 604], [x, 624], [x - 22, 604]], COLLAR);
    L([[x - 30, 586], [x, 612], [x + 30, 586]], 1.8);
    S(ell(x, 652, 6, 6), C.dark); S(ell(x, 694, 6, 6), C.dark);
});

// Rucksack straps down the child's front. Draw `bag` first, then the child, then these. (x, y): the child's face.
export const bagStraps = (k: Kit, x: number, y = 520) => at(k, 0, 520, 0, y, 1, () => {
  const { S, L } = k;
    S([[x - 46, 598], [x - 30, 598], [x - 28, 760], [x - 44, 760]], C.jumper);
    S([[x + 30, 598], [x + 46, 598], [x + 44, 760], [x + 28, 760]], C.jumper);
    L([[x - 46, 598], [x - 44, 760]], 1.4); L([[x + 46, 598], [x + 44, 760]], 1.4);
});


// ── CLOTHES ──

// The striped T-shirt, folded, 208 wide. x: its middle. y: what it lies on.
export const foldedTee = (k: Kit, x = 160, y = 700, s = 1) => at(k, 160, 700, x, y, s, () => {
  const { S, L, clip } = k;
    const body: P[] = [[100, 608], [160, 600], [220, 608], [224, 700], [96, 700]];
    const sl: P[] = [[100, 612], [72, 626], [58, 664], [86, 676], [104, 650]], sr: P[] = [[220, 612], [248, 626], [262, 664], [234, 676], [216, 650]];
    S(sl, C.white); S(sr, C.white);
    clip(sl, () => [632, 648].forEach((y) => S(rect(40, y, 60, 9), C.tomato)));
    clip(sr, () => [632, 648].forEach((y) => S(rect(220, y, 60, 9), C.tomato)));
    L(sl, 1.6); L(sr, 1.6);
    S(body, C.white);
    clip(body, () => [622, 644, 666, 688].forEach((y) => S(rect(90, y, 140, 9), C.tomato)));
    S(ell(160, 604, 24, 9, 0, 18), mix(C.white, C.shade, 0.6)); L(ell(160, 604, 24, 9, 0, 18).slice(0, 10), 1.7); // neck
    L([[96, 700], [100, 608], [160, 600], [220, 608], [224, 700]], 1.9);
});

// The teal trousers hanging over an edge, front on, 162 long. (x, y): the middle of the waistband's top.
export const trousersOver = (k: Kit, x = 160, y = 628, s = 1) => at(k, 160, 628, x, y, s, () => {
  const { S, L } = k;
    S(rect(106, 628, 108, 20), mix(C.teal, C.tile, 0.35));                 // waistband
    S([[106, 646], [158, 646], [154, 790], [110, 790]], C.teal);           // left leg
    S([[162, 646], [214, 646], [210, 790], [166, 790]], C.teal);           // right leg
    L([[106, 628], [214, 628]], 2); L([[106, 648], [214, 648]], 1.6); L([[160, 650], [160, 780]], 1.4);
    L([[110, 790], [154, 790]], 1.6); L([[166, 790], [210, 790]], 1.6);
});

// The same trousers held up in the air. (tx, top): the middle of the waistband's top. Draw the holding arm again after them.
export const trousersHeld = (k: Kit, tx: number, top: number) => {
  const { S, box } = k;
    const sc = mix(C.teal, C.tile, 0.35);
    const T = (pts: P[]) => pts.map(([x, y]) => [tx + x + (y * -0.06), top + y] as P);
    S(T([[0, 20], [-58, 20], [-60, 176], [-12, 180], [0, 60]]), C.teal); S(T([[0, 20], [58, 20], [64, 180], [16, 184], [0, 60]]), C.teal);
    S(T([[-58, 0], [58, 0], [58, 22], [-58, 22]]), sc);
    box(T([[-58, 0], [58, 0], [58, 22], [-58, 22]]));
    box(T([[-58, 22], [-60, 176], [-12, 180], [0, 60], [16, 184], [64, 180], [58, 22]]), 1.8, false);
};

// A foot in a striped sock, side on, sticking out from under something. (x, y): the top of the ankle. 196 long at s = 1, far larger than
// life: give it s = 0.5 beside the child, whose head is 125 wide.
export const sockFoot = (k: Kit, x = 322, y = 816, s = 1) => at(k, 322, 816, x, y, s, () => {
  const { S, L, clip } = k;
    const o: P[] = sm([[290, 817], [354, 815], [358, 865], [400, 885], [452, 899], [484, 923], [482, 951], [436, 959], [330, 955], [298, 931], [288, 885]]);
    S(o, C.tomato);
    clip(o, () => [330, 380, 430].forEach((x) => S(rect(x, 800, 14, 170), C.white)));
    L([...o, o[0]], 2);
});


// ── LIVING ROOM AND BEDROOM ──

// A floor-length mustard curtain at the left edge. drawn: 372 wide, enough to hide a child; otherwise tied back, 134 wide.
export const curtain = (k: Kit, drawn: boolean, x = 16, y = 865, s = 1) => at(k, 16, 865, x, y, s, () => {
  const { S, L, box } = k;
    if (drawn) {
      S(rect(16, 24, 372, 841), C.mustard);
      S(rect(236, 40, 16, 820), mix(C.mustard, C.dark, 0.14));
      L([[128, 40], [128, 840]], 1.6); L([[300, 40], [300, 840]], 1.6);
      box([[16, 24], [388, 24], [388, 865], [16, 865]], 1.8);
      S(rect(16, 14, 372, 14), C.dark);
    } else {
      S(rect(16, 24, 134, 841), C.mustard);
      S(rect(16, 418, 134, 24), mix(C.mustard, C.dark, 0.2));
      L([[80, 40], [80, 840]], 1.6);
      box([[16, 24], [150, 24], [150, 865], [16, 865]], 1.8);
      S(rect(16, 14, 134, 14), C.dark);
    }
});

const FUR = mix(C.dark, C.white, 0.55), FUR_D = mix(FUR, C.dark, 0.3), TAIL = mix(FUR, FUR_D, 0.45);
// The cat's head. t: how far its face is turned to the left, 0 is straight at us.
const catHead = (k: Kit, x: number, y: number, s: number, awake: boolean, sock = false, t = 0) => at(k, 646, 806, x, y, s, () => {
  const { S, L, clip } = k, hx = 646, hy = 806, head = ell(hx, hy, 50, 40, 0, 30);
    S(head, FUR); clip(head, () => S(ell(hx, hy + 46, 74, 18, 0, 26), FUR_D)); L(head.slice(16, 30), 1.8);
    if (sock) { // a whole striped sock, pulled down over the head: cuff on the cat, foot flopping to the right
      const o: P[] = sm([[606, 778], [602, 700], [606, 634], [640, 598], [710, 598], [772, 606], [800, 640], [776, 676], [716, 678], [692, 700], [692, 778]]);
      S(o, C.white); clip(o, () => { [690, 722].forEach((y) => S(rect(590, y, 116, 15), C.tomato)); S(sm([[590, 580], [664, 580], [640, 640], [590, 668]]), C.tomato); S(rect(698, 580, 15, 110), C.tomato); S(rect(730, 580, 15, 110), C.tomato); S(rect(762, 580, 60, 110), C.tomato); });
      L([...o, o[0]], 1.9);
      const cuff = limb([[598, 780], [622, 766], [648, 762], [676, 766], [698, 780]], [12, 12, 12, 12, 12]); S(cuff, C.tomato); L([...cuff, cuff[0]], 1.6);
    }
    // ears last, so they poke out through the cuff when the cat wears the sock
    S([[604, 790], [598, 744], [632, 774]], FUR); S([[686, 790], [694, 744], [658, 774]], FUR);
    S([[610, 778], [606, 756], [624, 772]], FUR_D); S([[680, 778], [688, 756], [668, 772]], FUR_D);
    L([[604, 790], [598, 744], [632, 774]], 1.6); L([[686, 790], [694, 744], [658, 774]], 1.6);
    if (awake) { S(ell(hx - 14 - t, 804, 5.4, 6.6, 0, 14), C.dark); S(ell(hx + 16 - t, 804, 5.4, 6.6, 0, 14), C.dark); }
    else { L(sm([[626, 806], [634, 812], [642, 806]], false), 2.6); L(sm([[648, 806], [656, 812], [664, 806]], false), 2.6); }
    S(ell(hx - t * 2.4, 824, 6, 4.4, 0, 12), C.blush); L([[hx - t * 2.4, 828], [hx - t * 2.4, 834]], 1.4); L(sm([[636 - t * 2, 836], [646 - t * 2, 840], [656 - t * 2, 836]], false), 1.4);
    L([[614, 824], [574, 818]], 1.2); L([[614, 832], [576, 838]], 1.2); if (!t) { L([[678, 824], [718, 818]], 1.2); L([[678, 832], [716, 838]], 1.2); }
});
// The family's grey cat. x: the middle of its body. y: what it lies or sits on.
// asleep: curled up, 280 wide, and drawn larger: beside or after another pose, give it s = 0.74 to match.
// sitting: upright, 180 tall. sniffing: crouched, nose to the ground at its left.
export const cat = (k: Kit, pose: "asleep" | "asleep in a sock" | "sitting" | "sniffing", x: number, y: number, tailUp = false, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, L, Q, clip } = k;
  if (pose === "asleep" || pose === "asleep in a sock") {
    const by = y - 50, body = ell(x, by, 116, 50, 0, 30);
    S(body, FUR); clip(body, () => S(ell(x, by + 60, 140, 28, 0, 30), FUR_D)); L(body.slice(14, 30), 1.8);
    const tail = limb([[x + 90, y - 14], [x + 26, y - 2], [x - 48, y - 8], [x - 98, y - 32], [x - 120, y - 70]], [12, 13, 13, 12, 9]); S(tail, TAIL); Q([...tail, tail[0]], 1.5, 0.7, 4); // curled round the front
    catHead(k, x + 86, y - 110, 1, false, pose === "asleep in a sock");
    return;
  }
  const sniff = pose === "sniffing";
  S(limb(tailUp ? [[x + 34, y - 30], [x + 84, y - 40], [x + 92, y - 112]] : [[x + 40, y - 16], [x + 92, y - 12], [x + 120, y - 26]], [9, 8, 7]), TAIL);
  const body = sniff ? ell(x + 12, y - 40, 74, 46, 0, 30) : ell(x, y - 62, 52, 60, 0, 30);
  S(body, FUR); clip(body, () => S(ell(x + 6, y + 6, 100, 24, 0, 30), FUR_D)); L([...body, body[0]], 1.8);
  if (sniff) catHead(k, x - 44, y - 14, 0.74, true, false, 12); else catHead(k, x + 4, y - 124, 0.74, true);
});

// The night light on its shelf. dark: the wall colour of a dark room, which switches it off; null is on. (x, y): the middle of the shelf's top.
export const nightLight = (k: Kit, dark: string | null, x = 145, y = 240, s = 1) => at(k, 145, 240, x, y, s, () => {
  const { S, L } = k;
  if (!dark) S(ell(132, 150, 130, 96), mix(C.board, C.moon, 0.7));
  S(rect(40, 240, 210, 16), C.hairA); L([[40, 256], [250, 256]], 2);
  S(sm([[108, 240], [114, 206], [122, 198], [148, 198], [156, 206], [162, 240]]), C.teal); L([[114, 206], [122, 198], [148, 198], [156, 206]], 1.6);
  S(sm([[66, 190], [88, 118], [128, 98], [162, 98], [196, 118], [214, 190]]), dark ? mix(C.mustard, dark, 0.45) : C.mustard);
  L([[66, 190], [88, 118], [128, 98], [162, 98], [196, 118], [214, 190]], 1.9); L([[66, 190], [214, 190]], 2);
});

const TEDDY = mix(C.hairA, C.floorD, 0.35), MUZZLE = mix(TEDDY, C.white, 0.45);
// the teddy's head alone: centre (cx, hc), scale s. Used standing, and on the pillow.
export const teddyHead = (k: Kit, cx: number, hc: number, s: number) => {
  const { S, L } = k;
  S(ell(cx - 36 * s, hc - 36 * s, 14 * s, 14 * s), TEDDY); S(ell(cx + 36 * s, hc - 36 * s, 14 * s, 14 * s), TEDDY); // ears
  S(ell(cx, hc, 46 * s, 40 * s), TEDDY); L(ell(cx, hc, 46 * s, 40 * s, 0, 22).slice(3, 19), 1.7); // head
  S(ell(cx, hc + 16 * s, 20 * s, 15 * s), MUZZLE);
  S(ell(cx, hc + 9 * s, 5 * s, 4 * s), C.dark);
  S(ell(cx - 16 * s, hc - 10 * s, 4 * s, 4.6 * s), C.dark); S(ell(cx + 16 * s, hc - 10 * s, 4 * s, 4.6 * s), C.dark);
};

// a standing brown teddy, feet on `base`; about 132 wide and 190 tall at s = 1
export const teddy = (k: Kit, cx: number, base: number, s: number) => {
  const { S, L } = k, Y = (d: number) => base - d * s;
  S(ell(cx - 28 * s, Y(9), 20 * s, 10 * s), TEDDY); S(ell(cx + 28 * s, Y(9), 20 * s, 10 * s), TEDDY); // feet
  S(ell(cx, Y(62), 50 * s, 58 * s), TEDDY); L(ell(cx, Y(62), 50 * s, 58 * s, 0, 22).slice(4, 18), 1.7); // body
  S(ell(cx - 60 * s, Y(72), 14 * s, 26 * s), TEDDY); S(ell(cx + 60 * s, Y(72), 14 * s, 26 * s), TEDDY); // arms
  teddyHead(k, cx, Y(150), s);
};


// ── KITCHEN AND TABLE THINGS ──

// A mustard lamp hanging from the ceiling, lit. x: its cord.
export const pendantLamp = (k: Kit, x = 470, s = 1) => at(k, 470, 0, x, 0, s, () => {
  const { S, L } = k;
  S(ell(470, 250, 130, 90), mix(C.board, C.white, 0.55));
  L([[470, 0], [470, 186]], 1.8);
  S(sm([[452, 186], [488, 186], [524, 238], [416, 238]], true, 5), C.mustard);
  L([[452, 186], [416, 238], [524, 238], [488, 186]], 2);
  S(ell(470, 244, 14, 8), C.white);
});

const SOUP = mix(C.red, C.dark, 0.1), SPOON = mix(C.shade, C.dark, 0.22);

// A spoon from its bowl B to the end of its handle T. rx, ry: the bowl's size.
export const spoon = (k: Kit, B: P, T: P, rx: number, ry: number, col: string = SPOON) => {
    const { S, L } = k;
    const dx = T[0] - B[0], dy = T[1] - B[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux, rot = Math.atan2(uy, ux);
    const h0: P = [B[0] + ux * rx * 0.7, B[1] + uy * rx * 0.7];
    S(sm([[h0[0] + nx * 4, h0[1] + ny * 4], [T[0] + nx * 6, T[1] + ny * 6], [T[0] - nx * 6, T[1] - ny * 6], [h0[0] - nx * 4, h0[1] - ny * 4]]), col);
    S(ell(B[0], B[1], rx, ry, rot, 22), col); L(ell(B[0], B[1], rx, ry, rot, 22), 1.5);
  };

// The big bowl of tomato soup, steaming, 236 wide. x: its middle. y: the table.
export const soupBowl = (k: Kit, x = 610, y = 626, s = 1) => at(k, 610, 626, x, y, s, () => {
  const { S, L } = k;
    S(sm([[492, 566], [512, 604], [560, 626], [660, 626], [708, 604], [728, 566]]), C.white);
    S(sm([[630, 584], [708, 604], [728, 566], [712, 614], [660, 626]]), C.shade);
    L(sm([[492, 566], [512, 604], [560, 626], [660, 626], [708, 604], [728, 566]], false), 2.2);
    S(ell(610, 566, 118, 26), C.white); L(ell(610, 566, 118, 26, 0, 28), 2.2);
    S(ell(610, 566, 104, 19), SOUP);
    S(ell(592, 560, 34, 5), mix(SOUP, C.white, 0.3));
    [572, 610, 648].forEach((x, i) => L(sm([[x, 528 - i * 4], [x - 14, 506], [x + 10, 486], [x - 6, 462]], false), 2.6, C.white)); // pale steam
});

// The empty bowl upside down, worn as a hat. (x, y): the middle of its rim.
export const bowlHat = (k: Kit, x: number, y: number) => { 
    const { S, L } = k;
    const w = 90;
    S(sm([[x - w, y], [x - w + 6, y - 36], [x - 56, y - 74], [x, y - 90], [x + 56, y - 74], [x + w - 6, y - 36], [x + w, y]]), C.white);
    S(sm([[x + 30, y - 76], [x + 56, y - 74], [x + w - 6, y - 36], [x + w, y], [x + 50, y - 6]]), C.shade);
    L(sm([[x - w, y], [x - w + 6, y - 36], [x - 56, y - 74], [x, y - 90], [x + 56, y - 74], [x + w - 6, y - 36], [x + w, y]], false), 2.2);
    S(ell(x, y - 92, 26, 7), C.shade); L(ell(x, y - 92, 26, 7, 0, 18), 1.6);
    L([[x - w, y], [x + w, y]], 2.2);
  };

  // a chunky mustard pencil: tip at b, along (dx, dy) for len px, pink eraser at the far end
export const pencil = (k: Kit, b: P, dx: number, dy: number, len: number) => {
    const { S, box } = k;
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
export const catDrawing = (k: Kit, cx: number, cy: number, s: number) => {
    const { S, L, box } = k;
    const at = (a: P[]): P[] => a.map(([x, y]): P => [cx + x * s, cy + y * s]);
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

// A sheet of paper.
export const paper = (k: Kit, x: number, y: number, w: number, h: number) => { k.S(rect(x, y, w, h), C.white); k.box([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); };

// The exercise book lying open, 160 wide. lifted: the right page is raised. written: pencil marks on it. x: its spine. y: the table.
export const book = (k: Kit, o: { lifted?: boolean; written?: boolean } = {}, x = 610, y = 696, s = 1) => at(k, 610, 696, x, y, s, () => {
  const { S, L } = k;
  S(sm([[530, 680], [610, 692], [690, 680], [688, 692], [610, 696], [532, 692]]), C.teal); // dark teal cover edge
  const leftWing: P[] = [[610, 650], [590, 641], [560, 645], [536, 660], [530, 676], [604, 684]];
  const rightWing: P[] = [[610, 650], [630, 641], [660, 645], [684, 660], [690, 676], [616, 684]];
  S(sm(leftWing), C.white); S(sm(rightWing), C.white);
  L(sm([[530, 676], [536, 660], [560, 645], [590, 641], [610, 650]], false), 1.8);
  L(sm([[610, 650], [630, 641], [660, 645], [684, 660], [690, 676]], false), 1.8);
  L([[610, 650], [610, 686]], 1.4, mix(C.shade, C.dark, 0.3));
  if (o.lifted) { // the near page lifted at its outer corner
    const flap = sm([[682, 672], [688, 640], [704, 604], [716, 610], [704, 652], [698, 676]]);
    S(flap, mix(C.white, C.shade, 0.25)); L([...flap, flap[0]], 1.8);
  }
  if (o.written) { // a few plain pencil dashes, no numbers
    L([[548, 662], [574, 660]], 2.4); L([[556, 674], [580, 672]], 2.4); L([[648, 662], [672, 660]], 2.4); L([[642, 674], [668, 672]], 2.4);
  }
});

// A glass of milk, 102 tall. x: its middle. y: the table.
export const milk = (k: Kit, x = 985, y = 692, s = 1) => at(k, 985, 692, x, y, s, () => {
  const { S, L, box } = k;
  S(rect(960, 590, 50, 102), mix(C.tile, C.white, 0.7));
  S(rect(960, 616, 50, 76), C.white); S(rect(960, 676, 50, 16), mix(C.white, C.shade, 0.5));
  L([[960, 616], [1010, 616]], 1.6);
  box([[960, 590], [1010, 590], [1010, 692], [960, 692]]);
});


// ── OUTDOORS ──

export const SKY_DUSK = mix(mix(C.board, C.mustard, 0.3), C.pink, 0.45);
export const GRASS = mix(C.leaf, C.white, 0.22), GRASS_D = mix(C.leaf, C.dark, 0.22);
export const TREE = mix(C.leaf, C.teal, 0.2), TREE_L = mix(C.leaf, C.white, 0.35), PARK_WOOD = mix(C.hairA, C.floorD, 0.4), SEAT = mix(C.floorD, C.mustard, 0.3);

export const PX = 230, PY = 300; // the swing's beam, at the middle of its top

// a swing: seat centre (sx, sy), seat half width hw, and where each rope leaves the beam (tl, tr: offsets from PX)
export type Swing = { sx: number; sy: number; hw: number; tl: number; tr: number };
export const REST: Swing = { sx: PX, sy: 790, hw: 75, tl: -75, tr: 75 }; // hanging still
export const HIGH: Swing = { sx: 290, sy: 700, hw: 95, tl: -75, tr: 140 }; // swung up and across in "more"
// x of a rope (side -1 = left, +1 = right) at height y: the rope runs in a straight line from the beam to the seat end
export const ropeX = (w: Swing, side: number, y: number): number => { const top = PX + (side < 0 ? w.tl : w.tr), bot = w.sx + side * w.hw; return top + ((bot - top) * (y - PY)) / (w.sy - PY); };
// the top half of an ellipse, from the left end, over the top, to the right end
export const archTop = (cx: number, cy: number, rx: number, ry: number, n = 24): P[] => Array.from({ length: n }, (_, i) => { const a = Math.PI + (Math.PI * i) / (n - 1); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as P; });

// The red and cream ball, with its shadow. r: its radius.
export const ball = (k: Kit, cx: number, cy: number, r: number) => {
  const { S, L } = k;
  S(ell(cx + 6, cy + r - 2, r * 0.9, r * 0.16), mix(GRASS_D, C.dark, 0.4)); // shadow on the grass
  S(ell(cx, cy, r, r, 0, 30), C.white); // cream half
  S(archTop(cx, cy, r, r), C.tomato); // red half
  L([[cx - r, cy], [cx + r, cy]], 1.8);
  L(ell(cx, cy, r, r, 0, 30).concat([[cx + r, cy]]), 2.2);
  S(ell(cx - r * 0.42, cy - r * 0.42, r * 0.17, r * 0.12, -0.6, 12), mix(C.tomato, C.white, 0.65));
};

// A round tree. (cx, cy): the middle of its leaves. base: the ground.
export const tree = (k: Kit, cx: number, cy: number, rx: number, ry: number, base: number) => {
  const { S, L } = k;
  S(limb([[cx, cy + ry * 0.5], [cx, base]], [11, 8]), C.hairA);
  S(ell(cx, cy, rx, ry, 0, 30), TREE);
  S(ell(cx - rx * 0.3, cy - ry * 0.28, rx * 0.5, ry * 0.42, 0, 20), TREE_L);
  L(ell(cx, cy, rx, ry, 0, 30).slice(14, 28), 2);
};

// The park gate, 180 wide. x: its middle. y: the ground.
export const gate = (k: Kit, x = 560, y = 740, s = 1) => at(k, 560, 740, x, y, s, () => {
  const { S, L } = k, x0 = 470, x1 = 650;
  S(archTop((x0 + x1) / 2, 500, (x1 - x0) / 2, 46), C.teal);
  S(rect(x0, 500, 14, 240), C.teal); S(rect(x1 - 14, 500, 14, 240), C.teal);
  S(rect(x0, 600, x1 - x0, 10), C.teal); S(rect(x0, 660, x1 - x0, 10), C.teal);
  for (let x = x0 + 30; x < x1 - 20; x += 30) S(rect(x, 506, 6, 234), mix(C.teal, C.white, 0.2));
  L([[x0, 740], [x0, 500]], 2); L([[x1, 740], [x1, 500]], 2); L(archTop((x0 + x1) / 2, 500, (x1 - x0) / 2, 46), 2);
});

// a bench in the foreground: one seat, a back rest on two uprights, two legs standing on the grass
export const bench = (k: Kit, x = 925, y = 904, s = 1) => at(k, 925, 904, x, y, s, () => {
  const { S, box } = k;
  S(rect(846, 834, 16, 70), PARK_WOOD); S(rect(990, 834, 16, 70), PARK_WOOD); // legs
  S(rect(836, 748, 14, 66), PARK_WOOD); S(rect(1000, 748, 14, 66), PARK_WOOD); // back uprights
  S(rect(830, 748, 190, 22), SEAT); box([[830, 748], [1020, 748], [1020, 770], [830, 770]], 1.8); // back rest
  S(rect(830, 812, 190, 22), SEAT); box([[830, 812], [1020, 812], [1020, 834], [830, 834]], 1.8); // seat
});

// a lamp post standing on the grass behind the bench, with a soft glow and a small lamp head
export const lamp = (k: Kit, x: number) => {
  const { S } = k;
  S(ell(x, 452, 72, 66), mix(SKY_DUSK, C.moon, 0.55)); // outer glow
  S(ell(x, 452, 46, 42), mix(C.moon, C.white, 0.4)); // inner glow
  S(rect(x - 4, 470, 8, 272), C.dark); // pole, standing on the grass
  S(sm([[x - 16, 474], [x + 16, 474], [x + 11, 456], [x - 11, 456]]), C.dark); // small lamp head
  S(ell(x, 468, 7, 5, 0, 12), C.moon);
};

// the swing set: A-frame legs, top bar, two ropes, and the wooden seat when it is hanging
export const swingSet = (k: Kit, w: Swing, seat: boolean) => {
  const { S, L } = k;
  [-1, 1].forEach((s) => { S(limb([[PX + s * 118, PY], [PX + s * 172, 884]], [8, 6]), PARK_WOOD); L([[PX + s * 118, PY], [PX + s * 172, 884]], 1.6); });
  S(rect(PX - 140, PY - 15, 280, 30), PARK_WOOD); L([[PX - 140, PY - 15], [PX + 140, PY - 15]], 1.8);
  [-1, 1].forEach((s) => { const top = PX + (s < 0 ? w.tl : w.tr), bot = w.sx + s * w.hw; L([[top, PY], [bot, w.sy]], 1.6); L([[top + 7, PY], [bot + 7, w.sy]], 1.6); });
  if (seat) { S(rect(w.sx - w.hw, w.sy - 10, 2 * w.hw, 22), SEAT); L([[w.sx - w.hw, w.sy - 10], [w.sx + w.hw, w.sy - 10]], 1.8); }
};


// ── SCHOOL ──

// The plain school building: red brick, a teal roof band, two rows of windows and a teal door. Drawn at its own spot:
// its floor-middle (540, 740). at() moves that point to (x, y) and scales it by s. No words on it.
export const schoolBuilding = (k: Kit, x = 540, y = 740, s = 1) => at(k, 540, 740, x, y, s, () => {
  const { S, L, box } = k, BRICK = mix(C.tomato, C.white, 0.55), WIN = C.tile;
  S(rect(70, 230, 940, 510), BRICK); box([[70, 230], [1010, 230], [1010, 740], [70, 740]], 2.2, false); // the wall
  S(rect(40, 196, 1000, 40), C.teal); box([[40, 196], [1040, 196], [1040, 236], [40, 236]], 1.8);        // roof band
  [[110, 270], [250, 270], [390, 270], [690, 270], [830, 270], [110, 412], [250, 412], [390, 412], [690, 412], [830, 412]].forEach(([wx, wy]) => {
    S(rect(wx, wy, 90, 100), C.white); S(rect(wx + 8, wy + 8, 74, 84), WIN);
    L([[wx + 45, wy + 8], [wx + 45, wy + 92]], 1.4); L([[wx + 8, wy + 50], [wx + 82, wy + 50]], 1.4);
    box([[wx, wy], [wx + 90, wy], [wx + 90, wy + 100], [wx, wy + 100]], 1.6);
  });
  S(rect(860, 520, 100, 220), C.teal); box([[860, 520], [960, 520], [960, 740], [860, 740]], 2); // the door, right of the middle so the family is not in front of it
  S(ell(940, 630, 6, 6), C.mustard);
});

// ── BUS ──

// A bus seat from the front, 400 wide by default: the tall mustard back, and the legs. cx: its middle. seatY: the top of the cushion.
// Draw it BEFORE the person, then busCushion AFTER them, so the thighs go behind the cushion's front edge.
export const busSeat = (k: Kit, cx: number, seatY = 750, w = 400) => {
  const { S, box } = k, SEAT_B = C.mustard, l = cx - w / 2;
  S(rect(l + 14, seatY + 20, 14, 850 - seatY - 20), C.dark); S(rect(l + w - 28, seatY + 20, 14, 850 - seatY - 20), C.dark); // the two legs, down to the floor at 850
  S(rect(l + 20, 470, w - 40, seatY - 470), SEAT_B); box([[l + 20, 470], [l + w - 20, 470], [l + w - 20, seatY], [l + 20, seatY]], 1.8, false); // the back
  S(rect(l + 60, 500, w - 120, 40), mix(SEAT_B, C.dark, 0.2)); // a darker band across the back
};

// The cushion of a bus seat, drawn after the person sitting on it. (cx, seatY) as busSeat.
export const busCushion = (k: Kit, cx: number, seatY = 750, w = 400) => {
  const { S, box } = k, SEAT_D = mix(C.mustard, C.dark, 0.2), l = cx - w / 2;
  S(rect(l, seatY, w, 42), SEAT_D); box([[l, seatY], [l + w, seatY], [l + w, seatY + 42], [l, seatY + 42]], 1.8);
};

// The bus's tall grab pole. x: its middle. It runs from the ceiling to the floor.
export const busPole = (k: Kit, x = 530) => {
  const { S, L } = k;
  S(rect(x - 8, 100, 16, 760), mix(C.shade, C.dark, 0.25)); L([[x - 8, 100], [x - 8, 860]], 1.5); L([[x + 8, 100], [x + 8, 860]], 1.5);
  S(rect(x - 14, 94, 28, 14), C.dark);
};

// A bus window, 960 wide, in a dark frame. The outside is drawn by `view`, clipped to the glass, so it cannot spill onto the frame.
export const busWindow = (k: Kit, view: () => void) => {
  const { S, L, clip, box } = k, GLASS = mix(C.tile, C.white, 0.5), glass = rect(84, 134, 912, 272);
  S(rect(60, 110, 960, 320), C.teal); box([[60, 110], [1020, 110], [1020, 430], [60, 430]], 2);
  S(glass, GLASS);
  clip(glass, () => { S(rect(84, 330, 912, 90), C.shade); L([[84, 330], [996, 330]], 1.6); view(); });
  L([[84, 134], [996, 134]], 1.6);
};

// A brown dog running, side on, 170 long. (x, y): the middle of its feet on the ground. d: 1 faces right, -1 left.
export const dog = (k: Kit, x: number, y: number, s = 1, d: 1 | -1 = 1) => {
  const { S, L, tube } = k, DOG = mix(C.hairA, C.floorD, 0.55), DOG_D = mix(DOG, C.dark, 0.3), P = (a: number, b: number): P => [x + a * d * s, y + b * s];
  tube([P(-36, -62), P(-66, -58), P(-90, -40)], [9 * s, 8 * s, 7 * s], DOG_D, 1.4);                 // tail, up and back
  tube([P(-40, -50), P(-62, -26), P(-84, -4)], [13 * s, 11 * s, 9 * s], DOG, 1.6);                  // back legs, stretched out
  tube([P(36, -50), P(60, -26), P(80, -4)], [13 * s, 11 * s, 9 * s], DOG, 1.6);                      // front legs, stretched out
  S(ell(x + 0 * d, y - 76 * s, 64 * s, 34 * s, 0, 24), DOG); L(ell(x, y - 76 * s, 64 * s, 34 * s, 0, 24).slice(4, 20), 1.8); // body
  S(ell(x + 66 * d * s, y - 96 * s, 26 * s, 21 * s, 0, 20), DOG); L(ell(x + 66 * d * s, y - 96 * s, 26 * s, 21 * s, 0, 20).slice(2, 18), 1.6); // head
  S(ell(x + 88 * d * s, y - 88 * s, 13 * s, 9 * s, 0, 14), DOG_D);                                  // snout
  S([P(56, -112), P(70, -132), P(74, -106)], DOG_D); L([P(56, -112), P(70, -132), P(74, -106)], 1.4); // ear
  S(ell(x + 72 * d * s, y - 102 * s, 4 * s, 4 * s, 0, 10), C.dark);                                  // eye
};

// A small house with a red roof, a teal door and one window, for outside a bus window. (x, y): the middle of its base.
export const house = (k: Kit, x: number, y: number, s = 1, lit = false) => at(k, x, y, x, y, s, () => {
  const { S, L, box } = k, WALL = mix(C.pink, C.white, 0.2);
  S(rect(x - 70, y - 150, 140, 150), WALL); box([[x - 70, y - 150], [x + 70, y - 150], [x + 70, y], [x - 70, y]], 1.8, false);
  S(sm([[x - 86, y - 146], [x, y - 228], [x + 86, y - 146]], false), C.tomato); L([[x - 86, y - 146], [x, y - 228], [x + 86, y - 146]], 1.8);
  S(rect(x - 16, y - 80, 32, 80), C.teal); S(rect(x + 24, y - 120, 34, 34), lit ? C.moon : C.tile); box([[x + 24, y - 120], [x + 58, y - 120], [x + 58, y - 86], [x + 24, y - 86]], 1.4);
});

// ── BAKING ──

// A big mixing bowl, white with a teal band, 236 wide. (x, y): the middle of its foot, on the table top. flour: a little flour in it.
export const mixingBowl = (k: Kit, x = 500, y = 616, s = 1, flour = false) => at(k, x, y, x, y, s, () => {
  const { S, L } = k, top = y - 104;
  S(sm([[x - 118, top], [x - 104, y - 40], [x - 62, y], [x + 62, y], [x + 104, y - 40], [x + 118, top]]), C.white);
  S([[x - 112, top + 30], [x + 112, top + 30], [x + 106, top + 50], [x - 106, top + 50]], C.tile);
  L(sm([[x - 118, top], [x - 104, y - 40], [x - 62, y], [x + 62, y], [x + 104, y - 40], [x + 118, top]], false), 2.2);
  S(ell(x, top, 118, 24), mix(C.white, C.shade, 0.5)); L(ell(x, top, 118, 24, 0, 28), 2.2);
  if (flour) S(ell(x, top + 4, 100, 15), C.white);
});

// A paper flour sack, 160 wide and 210 tall, cream with a red label. (x, y): the middle of its foot. tilt: degrees, turned about its foot (+ to the right).
export const flourBag = (k: Kit, x = 700, y = 616, s = 1, tilt = 0) => {
  const { S, L } = k, t = (tilt * Math.PI) / 180, R = (q: number[]): P => { const [a, b] = q, X = a * s, Y = b * s; return [x + X * Math.cos(t) - Y * Math.sin(t), y + X * Math.sin(t) + Y * Math.cos(t)]; };
  const body = sm([[-70, -210], [70, -210], [80, -30], [70, 0], [-70, 0], [-80, -30]].map(R) as P[]);
  S(body, C.white);
  S([[-74, -210], [74, -210], [70, -194], [-70, -194]].map(R) as P[], C.shade); L([[-74, -210], [74, -210]].map(R) as P[], 1.8); // the folded top
  S([[-54, -158], [54, -158], [54, -86], [-54, -86]].map(R) as P[], C.tomato); L([[-54, -158], [54, -158], [54, -86], [-54, -86], [-54, -158]].map(R) as P[], 1.6); // the label
  L(body.concat([body[0]]), 2.2);
  L([[-50, -210], [-56, -40]].map(R) as P[], 1.2); L([[52, -210], [56, -40]].map(R) as P[], 1.2); // two folds down the sack
};

// A white cloud of flour, about 200 wide at s = 1. (cx, cy): its middle.
export const flourCloud = (k: Kit, cx: number, cy: number, s = 1) => {
  const { S, L } = k, PUFFS: [number, number, number][] = [[0, 0, 34], [-36, -10, 26], [36, -8, 28], [-14, -34, 24], [18, -32, 26], [56, 12, 20], [-58, 10, 18], [2, 24, 24], [-30, 22, 18], [34, 22, 18]];
  PUFFS.forEach(([dx, dy, r]) => S(ell(cx + dx * s, cy + dy * s, r * s, r * s * 0.9, 0, 18), C.white));
  PUFFS.forEach(([dx, dy, r]) => L(ell(cx + dx * s, cy + dy * s, r * s, r * s * 0.9, 0, 18).slice(9, 18), 1.2, mix(C.shade, C.dark, 0.2)));
};

// Small specks of flour, [x, y, radius] each: on a table, a face or a cat.
export const flourDust = (k: Kit, xs: [number, number, number][]) => xs.forEach(([x, y, r]) => { k.S(ell(x, y, r, r * 0.7, 0, 10), C.white); k.L(ell(x, y, r, r * 0.7, 0, 10), 0.9, mix(C.shade, C.dark, 0.2)); });

// One egg standing on the table, 52 tall. (x, y): the middle of its foot.
export const egg = (k: Kit, x = 170, y = 616, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, L } = k;
  S(ell(x, y - 30, 24, 30, 0, 24), C.white); S(ell(x, y - 6, 20, 8, 0, 16), C.shade); L(ell(x, y - 30, 24, 30, 0, 24), 1.8);
});

// The grey oven, 260 wide and 340 tall, with a dark glass door and four knobs. (x, y): the middle of its foot.
export const oven = (k: Kit, x = 1000, y = 740, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, L, box } = k, PANEL = mix(C.shade, C.dark, 0.2);
  S(rect(x - 130, y - 340, 260, 340), C.white); box([[x - 130, y - 340], [x + 130, y - 340], [x + 130, y], [x - 130, y]], 2);
  S(rect(x - 130, y - 340, 260, 60), PANEL); L([[x - 130, y - 280], [x + 130, y - 280]], 1.6);
  [-88, -48, 48, 88].forEach((dx) => S(ell(x + dx, y - 310, 9, 9, 0, 12), C.dark));
  S(rect(x - 100, y - 262, 200, 12), C.dark);                                          // door handle
  S(rect(x - 104, y - 246, 208, 184), mix(C.dark, C.mustard, 0.22)); box([[x - 104, y - 246], [x + 104, y - 246], [x + 104, y - 62], [x - 104, y - 62]], 2);
  S(rect(x - 130, y - 50, 260, 50), PANEL); L([[x - 130, y - 50], [x + 130, y - 50]], 1.6);
});

// A round sponge cake on a white plate, with pink icing and a cherry. 200 wide. (x, y): the middle of the plate, on the table top.
export const cake = (k: Kit, x = 500, y = 616, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, L, box } = k, SPONGE = mix(C.floor, C.white, 0.45);
  S(ell(x, y - 6, 124, 22, 0, 28), C.white); L(ell(x, y - 6, 124, 22, 0, 28), 1.8);
  S(rect(x - 96, y - 84, 192, 78), SPONGE); box([[x - 96, y - 84], [x + 96, y - 84], [x + 96, y - 6], [x - 96, y - 6]], 2, false);
  S(rect(x - 96, y - 52, 192, 14), C.red);                                                                          // jam layer
  S(ell(x, y - 84, 96, 22, 0, 26), C.pink); L(ell(x, y - 84, 96, 22, 0, 26), 1.8);                                  // icing
  [-70, -28, 16, 58].forEach((dx) => S(ell(x + dx, y - 74, 10, 12, 0, 10), C.pink));                                 // drips
  S(ell(x, y - 110, 13, 13, 0, 14), C.tomato); L(ell(x, y - 110, 13, 13, 0, 14), 1.4);                              // cherry
});

// ── KITCHEN FOOD ── all of it stands on a table: (x, y) is the middle of its foot, on the table top.

// A white plate from the side, 150 wide.
export const plate = (k: Kit, x: number, y: number, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, L } = k; S(ell(x, y - 7, 75, 11, 0, 26), C.white); L(ell(x, y - 7, 75, 11, 0, 26), 1.8);
});
// A wedge of yellow cheese with holes, 120 wide and 72 tall.
export const cheese = (k: Kit, x: number, y: number, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, box } = k, SIDE = mix(C.mustard, C.white, 0.35), front: P[] = [[x - 60, y - 40], [x + 60, y - 40], [x + 60, y], [x - 60, y]], top: P[] = [[x - 60, y - 40], [x + 34, y - 72], [x + 60, y - 40]];
  S(front, SIDE); S(top, C.mustard); box(front, 1.9); box(top, 1.9);
  ([[-34, -20, 9], [2, -12, 7], [30, -24, 10]] as const).forEach(([a, b, r]) => S(ell(x + a, y + b, r, r * 0.9, 0, 14), mix(C.mustard, C.hairA, 0.25)));
});
// A round loaf with three cuts, 160 wide.
export const loaf = (k: Kit, x: number, y: number, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, L } = k, CRUST = mix(C.floorD, C.hairA, 0.3), body = sm([[x - 78, y], [x - 80, y - 34], [x - 50, y - 66], [x, y - 74], [x + 50, y - 66], [x + 80, y - 34], [x + 78, y]]);
  S(body, CRUST); L([...body, body[0]], 2); [-36, 0, 36].forEach((d) => L([[x + d - 10, y - 56], [x + d + 8, y - 34]], 5, mix(C.floor, C.white, 0.4)));
});
// A red apple, 62 wide.
export const apple = (k: Kit, x: number, y: number, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, L } = k, body = sm([[x, y - 50], [x + 18, y - 56], [x + 31, y - 38], [x + 24, y - 8], [x + 8, y], [x, y - 3], [x - 8, y], [x - 24, y - 8], [x - 31, y - 38], [x - 18, y - 56]]);
  S(body, C.tomato); L([...body, body[0]], 1.9); L([[x, y - 50], [x + 4, y - 68]], 3, C.hairA); S(ell(x + 15, y - 66, 12, 5, -0.4, 12), C.leaf);
});
// A round biscuit seen face on, 60 across. (x, y) is its middle, so it can be held.
export const biscuit = (k: Kit, x: number, y: number, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, L } = k; S(ell(x, y, 30, 29, 0, 22), mix(C.floorD, C.mustard, 0.35)); L(ell(x, y, 30, 29, 0, 22), 1.9);
  ([[-11, -9], [9, -12], [0, 3], [-12, 11], [13, 9]] as const).forEach(([a, b]) => S(ell(x + a, y + b, 4, 4, 0, 10), C.hairA));
});
// A yellow banana lying on its back, 130 wide.
export const banana = (k: Kit, x: number, y: number, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, L } = k, b = sm([[x - 64, y - 44], [x - 40, y - 12], [x, y], [x + 40, y - 12], [x + 64, y - 46], [x + 52, y - 50], [x + 28, y - 34], [x, y - 28], [x - 28, y - 34], [x - 54, y - 50]]);
  S(b, C.mustard); L([...b, b[0]], 2); S(ell(x + 59, y - 49, 7, 6, 0, 10), C.hairA); S(ell(x - 60, y - 48, 6, 5, 0, 10), C.hairA);
});
// An open box of chocolate squares, 150 wide, teal.
export const chocolateBox = (k: Kit, x: number, y: number, s = 1) => at(k, x, y, x, y, s, () => {
  const { S, box } = k, f: P[] = [[x - 75, y - 40], [x + 75, y - 40], [x + 75, y], [x - 75, y]], lid: P[] = [[x - 75, y - 40], [x - 66, y - 92], [x + 66, y - 92], [x + 75, y - 40]];
  S(lid, mix(C.teal, C.white, 0.3)); box(lid, 1.8); [-48, -16, 16, 48].forEach((d) => { const q = rect(x + d - 13, y - 58, 26, 20); S(q, C.hairA); box(q, 1.4); }); S(f, C.teal); box(f, 2); S(rect(x - 75, y - 26, 150, 9), C.mustard);
});

// ── RAIN ──

// A big window in a white frame, with a sill. weather: "rain" (grey glass, falling streaks) or "sun" (blue sky, a sun). (x, y): its top left glass corner.
export const rainWindow = (k: Kit, x: number, y: number, w: number, h: number, weather: "rain" | "sun") => {
  const { S, L, D, box } = k, sky = weather === "rain" ? mix(C.tile, C.dark, 0.38) : mix(C.tile, C.white, 0.35);
  S(rect(x - 20, y - 20, w + 40, h + 40), C.white); box([[x - 20, y - 20], [x + w + 20, y - 20], [x + w + 20, y + h + 20], [x - 20, y + h + 20]], 2);
  S(rect(x, y, w, h), sky);
  if (weather === "sun") { S(ell(x + w * 0.24, y + h * 0.26, 46, 46), C.mustard); } // the sun, left of centre, clear of the people
  if (weather === "rain") for (let i = 0; i < 46; i++) { const px = x + ((i * 97) % w), py = y + ((i * 53) % h); D([px, py], [px - 12, py + 44], 5, mix(sky, C.white, 0.55)); }
  S(rect(x + w / 2 - 8, y, 16, h), C.white); S(rect(x, y + h / 2 - 8, w, 16), C.white); // the glazing bars
  box([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 1.6);
  S(rect(x - 34, y + h + 20, w + 68, 18), C.white); L([[x - 34, y + h + 20], [x + w + 34, y + h + 20]], 2);
};

// A big open umbrella, held indoors. (cx, cy): the middle of the canopy's bottom edge. rx: half its width. handle: where the hand holds the stick.
export const umbrella = (k: Kit, cx: number, cy: number, rx: number, col: string, handle: P) => {
  const { S, L } = k, ry = rx * 0.42, top = archTop(cx, cy, rx, ry, 24);
  const scallops: P[] = []; for (let i = 0; i <= 6; i++) scallops.push([cx + rx - (2 * rx * i) / 6, cy + (i % 2 ? 18 : 2)] as P); // bottom edge, right to left
  const canopy = [...top, ...scallops];
  S(canopy, col); L(canopy.concat([canopy[0]]), 2.2);
  for (let i = 1; i < 6; i++) { const a = Math.PI + (Math.PI * i) / 6; L([[cx, cy], [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]], 1.4, mix(col, C.dark, 0.35)); }
  S(limb([[cx, cy], handle], [5, 5]), C.dark); L([[cx - 5, cy], [handle[0] - 5, handle[1]]], 1.2);
};

// ── THE MARKET ──

const CRATE = C.floorD, STALL = mix(C.hairA, C.floorD, 0.45);
const round = (k: Kit, x: number, y: number, r: number, c: string) => { k.S(ell(x, y, r, r * 0.95), c); k.Q(ell(x, y, r, r * 0.95, 0, 20).slice(9, 20), 1.6); };
export const GRAPE = mix(C.jumper, C.red, 0.45);
// The stall's roof posts and striped awning. (x, y): the awning's top left. w: its width. Draw the posts before the seller, the awning after.
export const stallPosts = (k: Kit, x: number, y: number, w: number, foot: number) => [x + 22, x + w - 38].forEach((q) => k.S(rect(q, y + 60, 16, foot - y - 60), C.hairA));
export const awning = (k: Kit, x: number, y: number, w: number) => {
  const n = 8, s = w / n;
  for (let i = 0; i < n; i++) { const c = i % 2 ? C.white : C.tomato, q = ell(x + (i + 0.5) * s, y + 90, s / 2, 26, 0, 20); k.S(rect(x + i * s, y, s, 90), c); k.S(q, c); k.Q(q.slice(0, 11), 1.6); }
  k.L([[x, y], [x + w, y]], 2.4);
};
// The counter, wooden boards down to the ground. (x, top): its top left.
export const stallFront = (k: Kit, x: number, top: number, w: number, foot = 890) => {
  k.S(rect(x, top, w, foot - top), STALL); k.box([[x, top], [x + w, top], [x + w, foot], [x, foot]], 2);
  [0.25, 0.5, 0.75].forEach((t) => k.L([[x + 4, top + (foot - top) * t], [x + w - 4, top + (foot - top) * t]], 1.4));
};
// A crate of fruit. (x, y): the middle of its foot is x + w / 2. r: the size of one fruit; small for grapes.
export const crate = (k: Kit, x: number, y: number, w: number, fruit: string, r = 19) => {
  for (let j = 0; j < 2; j++) for (let i = 0; i * r * 1.8 < w - r * (2.2 + j * 1.8); i++) round(k, x + r * (1.3 + j * 0.9) + i * r * 1.8, y - 58 - j * r * 1.1, r, fruit);
  k.S(rect(x, y - 54, w, 54), CRATE); k.box([[x, y - 54], [x + w, y - 54], [x + w, y], [x, y]], 1.8); k.L([[x + 4, y - 27], [x + w - 4, y - 27]], 1.4);
};
// Kitchen scales. (x, y): the middle of the foot; the pan is 88 above it. full: apples in the pan, and the needle turned.
export const scales = (k: Kit, x: number, y: number, full = false) => {
  k.S([[x - 34, y - 78], [x + 34, y - 78], [x + 46, y], [x - 46, y]], C.teal); k.S(ell(x, y - 40, 25, 25), C.white); k.Q(ell(x, y - 40, 25, 25, 0, 24), 1.6, 0.3, 2);
  k.L(full ? [[x, y - 40], [x + 10, y - 24]] : [[x, y - 40], [x, y - 58]], 2.4);
  if (full) [[-34, 106], [0, 108], [34, 106], [-17, 134], [17, 134]].forEach(([d, h]) => round(k, x + d, y - h, 18, C.tomato));
  k.S(ell(x, y - 88, 62, 11), C.grey); k.Q(ell(x, y - 88, 62, 11, 0, 24), 1.6);
};
// A shopping basket. (x, y): the middle of its foot; the top of the handle is 134 above it. full: grapes, carrots and chocolate in it.
export const basket = (k: Kit, x: number, y: number, full = false) => {
  k.L(sm([[x - 52, y - 66], [x - 40, y - 134], [x + 40, y - 134], [x + 52, y - 66]], false), 6, C.hairA);
  if (full) {
    carrot(k, [x + 24, y - 56], [x + 40, y - 104]); carrot(k, [x + 4, y - 56], [x + 12, y - 112]);
    k.S([[x - 14, y - 60], [x - 20, y - 100], [x + 2, y - 104], [x + 8, y - 60]], C.hairA); k.S([[x - 14, y - 60], [x - 18, y - 84], [x + 5, y - 87], [x + 8, y - 60]], C.tomato);
    [[-46, 72], [-30, 72], [-38, 84], [-24, 86], [-31, 97]].forEach(([d, h]) => round(k, x + d, y - h, 10, GRAPE));
  }
  const b: P[] = [[x - 62, y - 68], [x + 62, y - 68], [x + 48, y], [x - 48, y]]; k.S(b, CRATE); k.box(b, 1.8); [22, 44].forEach((d) => k.L([[x - 62 + d * 0.2, y - 68 + d], [x + 62 - d * 0.2, y - 68 + d]], 1.3));
};
// A carrot from its tip to its top, with leaves.
export const carrot = (k: Kit, tip: P, top: P) => {
  const [dx, dy] = [top[0] - tip[0], top[1] - tip[1]]; [-0.16, 0.02, 0.2].forEach((a) => k.L([top, [top[0] + dx * 0.4 - dy * a, top[1] + dy * 0.4 + dx * a]], 4, C.leaf));
  const s = limb([tip, [(tip[0] + top[0]) / 2, (tip[1] + top[1]) / 2], top], [3, 8, 11]); k.S(s, mix(C.tomato, C.mustard, 0.5)); k.Q(s, 1.3);
};
// Coins on the counter or in a palm. (x, y): the middle of the lowest.
export const coins = (k: Kit, x: number, y: number) => ([[-14, 0], [12, 2], [0, -8]] as const).forEach(([a, b]) => { k.S(ell(x + a, y + b, 14, 8), C.mustard); k.Q(ell(x + a, y + b, 14, 8, 0, 18), 1.4); });
// A shopping list: ticks and lines, never words. (x, y): its top left, 74 by 104 at s = 1.
export const shoppingList = (k: Kit, x: number, y: number, s = 1) => k.place(x, y, s, () => { k.S(rect(0, 0, 74, 104), C.white); [22, 44, 66, 88].forEach((v, i) => { k.S(ell(14, v, 5, 5), [C.tomato, C.mustard, C.teal, C.leaf][i]); k.L([[26, v], [i % 2 ? 54 : 62, v]], 2, C.jumper); }); k.box([[0, 0], [74, 0], [74, 104], [0, 104]], 1.6); });

// ── THE DOCTOR'S ROOM ──

// The couch: a padded bench on four legs. (x, y): the top left of the cushion. The feet are 200 below it.
export const couch = (k: Kit, x: number, y: number, w: number) => {
  [x + 26, x + w - 46].forEach((q) => { k.S(rect(q, y + 40, 20, 160), C.trouser); k.box([[q, y + 40], [q + 20, y + 40], [q + 20, y + 200], [q, y + 200]], 1.5); });
  k.S(rect(x, y, w, 48), C.teal); k.S(rect(x, y - 6, w, 16), C.white); k.box([[x, y - 6], [x + w, y - 6], [x + w, y + 48], [x, y + 48]], 2);
};
// The eye chart, dots and never letters. (x, y): its top left, 130 by 190.
export const eyeChart = (k: Kit, x: number, y: number) => {
  k.S(rect(x, y, 130, 190), C.white); k.box([[x, y], [x + 130, y], [x + 130, y + 190], [x, y + 190]], 1.8);
  [[1, 17], [2, 13], [3, 10], [4, 7]].forEach(([n, r], j) => { for (let i = 0; i < n; i++) k.S(ell(x + 65 + (i - (n - 1) / 2) * 30, y + 32 + j * 42, r, r), j === 1 ? C.tomato : C.teal); });
};
// A plaster. (x, y): its middle. a: degrees.
export const plaster = (k: Kit, x: number, y: number, a = 0, s = 1) => {
  const c = Math.cos((a * Math.PI) / 180), d = Math.sin((a * Math.PI) / 180), q = ([[-25, -9], [25, -9], [25, 9], [-25, 9]] as P[]).map(([u, v]): P => [x + (u * c - v * d) * s, y + (u * d + v * c) * s]);
  k.S(q, C.pink); k.S(ell(x, y, 8 * s, 7 * s), mix(C.pink, C.white, 0.6)); k.box(q, 1.5);
};
// The doctor's stethoscope, round the neck. (x, y): the doctor's face. to: where its round end is; leave it out to let it hang.
export const stethoscope = (k: Kit, x: number, y: number, to?: P) => {
  const mid: P = [x - 14, y + 218], end: P = to ?? [x - 26, y + 270];
  k.L(sm([[x - 36, y + 104], [x - 40, y + 170], mid, [x + 20, y + 208], [x + 50, y + 160], [x + 48, y + 104]], false), 5, C.dark);
  k.L(sm(to ? [mid, [(mid[0] + end[0]) / 2, Math.max(mid[1], end[1]) + 46], end] : [mid, [x - 20, y + 250], end], false), 4.5, C.dark);
  k.S(ell(end[0], end[1], 13, 13), C.grey); k.Q(ell(end[0], end[1], 13, 13, 0, 18), 1.6);
};

// ── A VIDEO CALL ──

// A big screen on a table. (x, y): the top left of the picture in it, w by h; the frame is 20 wider all round. view draws what is on it, cut to fit.
export const screen = (k: Kit, x: number, y: number, w: number, h: number, view: () => void) => {
  k.S(rect(x - 20, y - 20, w + 40, h + 40), C.dark); k.S(rect(x, y, w, h), mix(C.tile, C.white, 0.35)); k.clip(rect(x, y, w, h), view);
  k.box([[x - 20, y - 20], [x + w + 20, y - 20], [x + w + 20, y + h + 20], [x - 20, y + h + 20]], 2);
};

// ── A BIRTHDAY ──

// A balloon. (x, y): its middle. to: where the string ends.
export const balloon = (k: Kit, x: number, y: number, c: string, to: P) => {
  k.L(sm([[x, y + 56], [x + 12, y + 120], to], false), 1.6); k.S(ell(x, y, 42, 52), c); k.S([[x - 8, y + 60], [x + 8, y + 60], [x, y + 48]], c);
  k.S(ell(x - 14, y - 18, 8, 13, 0.3), mix(c, C.white, 0.55)); k.Q(ell(x, y, 42, 52, 0, 26).slice(12, 26), 1.7);
};
// A paper hat. (x, y): the middle of its rim.
export const partyHat = (k: Kit, x: number, y: number, c: string) => {
  k.S([[x - 40, y], [x + 40, y - 2], [x + 4, y - 92]], c); k.S([[x - 28, y - 26], [x + 29, y - 28], [x + 22, y - 44], [x - 20, y - 42]], C.white); k.S(ell(x + 4, y - 94, 12, 12), C.mustard); k.box([[x - 40, y], [x + 40, y - 2], [x + 4, y - 92]], 1.7);
};
// One big candle. (x, y): its foot; the flame is 84 above, in its own pale glow. flame: burning, blown sideways, sparkling, or out with a line of smoke.
export const candle = (k: Kit, x: number, y: number, c: string, flame: "lit" | "blown" | "sparks" | "out" = "lit") => {
  k.S(rect(x - 8, y - 60, 16, 60), c); [14, 34].forEach((d) => k.L([[x - 8, y - d], [x + 8, y - d - 10]], 2.4, C.white)); k.box([[x - 8, y - 60], [x + 8, y - 60], [x + 8, y], [x - 8, y]], 1.4); k.L([[x, y - 60], [x, y - 68]], 2);
  if (flame === "out") return void k.L(sm([[x, y - 72], [x + 9, y - 88], [x - 5, y - 106], [x + 7, y - 126]], false), 2.2, C.grey);
  const dx = flame === "blown" ? 30 : 0, f = sm([[x - 11, y - 76], [x + dx, y - 114 + dx * 0.8], [x + 11 + dx * 0.3, y - 76], [x, y - 66]]);
  k.S(ell(x + dx * 0.4, y - 86, 34, 36), mix(C.white, C.mustard, 0.12)); k.S(f, C.tomato); k.S(ell(x + dx * 0.2, y - 77, 5, 8), C.mustard); k.box(f, 1.3);
  if (flame === "sparks") [-150, -115, -90, -65, -30].forEach((a) => { const u = Math.cos((a * Math.PI) / 180), v = Math.sin((a * Math.PI) / 180); k.L([[x + u * 42, y - 86 + v * 42], [x + u * 64, y - 86 + v * 64]], 4, C.tomato); });
};
// A wrapped present. (x, y): the middle of its foot. w: its width; it is 0.7 as tall, with the bow above.
export const present = (k: Kit, x: number, y: number, w: number, c: string) => {
  const h = w * 0.7; k.S(rect(x - w / 2, y - h, w, h), c); k.S(rect(x - 9, y - h, 18, h), C.mustard); k.box([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], 1.8);
  [-1, 1].forEach((s) => { const q = ell(x + s * 19, y - h - 11, 19, 11, s * -0.35, 18); k.S(q, C.mustard); k.Q(q, 1.5); });
};

// ── THE RESTAURANT ──

// A checked cloth over a table's edge. (x, y): the top left of the table top. w: the table's width.
export const tableCloth = (k: Kit, x: number, y: number, w: number) => {
  const q: P[] = [[x - 4, y - 2], [x + w + 4, y - 2], [x + w + 10, y + 76], [x - 10, y + 76]]; k.S(q, C.white); for (let i = 0; 6 + i * 58 + 22 < w; i++) k.S(rect(x + 6 + i * 58, y, 22, 74), C.tomato); k.box(q, 1.8);
};
// A plate seen from the side. (x, y): the middle of its foot. food: the colour of what is on it, null for empty.
export const dinnerPlate = (k: Kit, x: number, y: number, food: string | null = C.tomato) => {
  if (food) { k.S(ell(x, y - 22, 44, 22), food); k.S(ell(x + 22, y - 24, 20, 14), C.leaf); }
  k.S([[x - 72, y - 16], [x + 72, y - 16], [x + 36, y], [x - 36, y]], C.white); k.L([[x - 72, y - 16], [x - 36, y], [x + 36, y], [x + 72, y - 16]], 1.8); k.L([[x - 72, y - 16], [x + 72, y - 16]], 1.4);
};
// Steam above something hot. (x, y): where it rises from.
export const steam = (k: Kit, x: number, y: number) => [-22, 0, 22].forEach((d) => k.L(sm([[x + d, y], [x + d + 9, y - 16], [x + d - 7, y - 34], [x + d + 5, y - 52]], false), 3, C.grey));
// A tumbler. (x, y): the middle of its foot. spilt: on its side, with the water out of it to the left.
export const tumbler = (k: Kit, x: number, y: number, spilt = false) => {
  const water = mix(C.tile, C.white, 0.15), glass = mix(C.tile, C.white, 0.7);
  if (spilt) { k.S(ell(x - 74, y - 3, 78, 9), water); k.Q(ell(x - 74, y - 3, 78, 9, 0, 24), 1.4); const g: P[] = [[x - 8, y - 42], [x + 54, y - 36], [x + 54, y - 6], [x - 8, y]]; k.S(g, glass); return k.box(g, 1.7); }
  const g: P[] = [[x - 21, y - 62], [x + 21, y - 62], [x + 15, y], [x - 15, y]]; k.S(g, glass); k.S([[x - 19, y - 42], [x + 19, y - 42], [x + 15, y], [x - 15, y]], water); k.box(g, 1.7);
};
// The waiter's order pad, lines and never words. (x, y): its middle.
export const pad = (k: Kit, x: number, y: number) => {
  k.S(rect(x - 30, y - 42, 60, 80), C.white); k.S(rect(x - 30, y - 42, 60, 12), C.tomato); [-14, 2, 18].forEach((d) => k.L([[x - 20, y + d], [x + 18, y + d]], 1.2)); k.box([[x - 30, y - 42], [x + 30, y - 42], [x + 30, y + 38], [x - 30, y + 38]], 1.5);
};

// ── THE HOLIDAY ──

// A suitcase in two parts, so that things can go in it. (x, y): the bottom left. w: its width. Draw suitcaseBack, the things, then suitcaseFront.
export const suitcaseBack = (k: Kit, x: number, y: number, w: number) => {
  const lid: P[] = [[x - 14, y - 196], [x + w + 14, y - 196], [x + w, y - 74], [x, y - 74]];
  k.S(lid, mix(C.tomato, C.dark, 0.18)); k.S([[x + 6, y - 180], [x + w - 6, y - 180], [x + w - 14, y - 74], [x + 14, y - 74]], C.shade); k.box(lid, 1.8);
};
export const suitcaseFront = (k: Kit, x: number, y: number, w: number) => {
  k.S(rect(x, y - 78, w, 78), C.tomato); k.box([[x, y - 78], [x + w, y - 78], [x + w, y], [x, y]], 2); [0.2, 0.8].forEach((t) => k.S(rect(x + w * t - 13, y - 78, 26, 78), C.hairA)); k.S(rect(x + w / 2 - 26, y - 48, 52, 14), C.mustard);
};
// The lid down on too much: it slopes, and clothes stick out of the gap. Goes on top of suitcaseFront.
export const suitcaseLid = (k: Kit, x: number, y: number, w: number) => {
  k.S(sm([[x + w * 0.3, y - 70], [x + w * 0.42, y - 100], [x + w * 0.9, y - 122], [x + w - 6, y - 70]]), C.shade); k.S(sm([[x + w * 0.62, y - 100], [x + w * 0.74, y - 98], [x + w * 0.76, y - 34], [x + w * 0.64, y - 28]]), C.tile); k.L(sm([[x + w * 0.62, y - 96], [x + w * 0.64, y - 28], [x + w * 0.76, y - 34], [x + w * 0.74, y - 96]], false), 1.6);
  const lid: P[] = [[x - 4, y - 104], [x + w + 4, y - 158], [x + w + 4, y - 122], [x - 4, y - 78]]; k.S(lid, mix(C.tomato, C.dark, 0.18)); k.box(lid, 2);
};

// ── THE TALE ──

// The castle far off. (x, y): the middle of its foot, 270 wide and 340 high.
export const castle = (k: Kit, x: number, y: number, s = 1) => at(k, 0, 0, x, y, s, () => {
  ([[-125, -210, 70, 210], [-35, -260, 80, 260], [63, -200, 62, 200]] as const).forEach(([a, b, w, h]) => { k.S(rect(a, b, w, h), C.white); const roof: P[] = [[a - 10, b], [a + w + 10, b], [a + w / 2, b - 84]]; k.S(roof, C.tomato); k.box([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], 1.6); k.box(roof, 1.6); k.S(rect(a + w / 2 - 9, b + 40, 18, 34), C.teal); });
});
// The village well, with its roof. (x, y): the middle of its foot. The rim is 170 above, 300 wide.
export const well = (k: Kit, x: number, y: number, s = 1) => at(k, 0, 0, x, y, s, () => {
  const stone = mix(C.grey, C.white, 0.35), wood = C.hairA;
  [-122, 106].forEach((a) => { k.S(rect(a, -430, 16, 280), wood); k.box([[a, -430], [a + 16, -430], [a + 16, -150], [a, -150]], 1.4); });
  const roof: P[] = [[-176, -410], [176, -410], [96, -510], [-96, -510]]; k.S(roof, C.tomato); k.box(roof, 2); [-60, 0, 60].forEach((a) => k.L([[a * 0.8, -506], [a * 1.4, -414]], 1.4));
  k.S(rect(-140, -170, 280, 170), stone); k.S(rect(-152, -178, 304, 28), mix(stone, C.white, 0.35)); k.box([[-140, -150], [140, -150], [140, 0], [-140, 0]], 2); k.box([[-152, -178], [152, -178], [152, -150], [-152, -150]], 2);
  [[-140, -100, 280], [-140, -50, 280]].forEach(([a, b, w]) => k.L([[a, b], [a + w, b]], 1.4)); ([[-70, -150], [20, -150], [96, -150], [-104, -100], [-20, -100], [66, -100], [-66, -50], [26, -50], [100, -50]] as const).forEach(([a, b]) => k.L([[a, b], [a, b + 50]], 1.4));
});
// The frog with a crown. (x, y): the middle of its foot, 190 wide. speaking: its mouth is open.
export const frog = (k: Kit, x: number, y: number, speaking = false, s = 1) => at(k, 0, 0, x, y, s, () => {
  const G = mix(C.leaf, C.mustard, 0.22);
  [-1, 1].forEach((d) => { k.S(ell(d * 62, -26, 34, 28), G); k.S(ell(d * 62, -6, 34, 9), G); k.Q(ell(d * 62, -26, 34, 28, 0, 20).slice(d > 0 ? 14 : 8, d > 0 ? 20 : 14), 1.7); });
  k.S(ell(0, -48, 62, 48), G); k.S(ell(0, -32, 40, 30), mix(G, C.white, 0.55));
  [-1, 1].forEach((d) => { k.S(ell(d * 34, -96, 20, 20), G); k.S(ell(d * 34, -98, 12, 12), C.white); k.S(ell(d * 34 - 3, -97, 6, 7), C.dark); k.Q(ell(d * 34, -96, 20, 20, 0, 20).slice(9, 20), 1.6); });
  k.S(ell(0, -76, 52, 24), G);
  if (speaking) { k.S(ell(0, -70, 26, 14), C.red); k.Q(ell(0, -70, 26, 14, 0, 24), 1.6); } else k.L(sm([[-34, -74], [0, -60], [34, -74]], false), 2.6);
  const c: P[] = [[-26, -104], [-30, -138], [-13, -122], [0, -146], [13, -122], [30, -138], [26, -104]]; k.S(c, C.mustard); k.box(c, 1.6);
});

// ── THE EVENING ──

// A mug. (x, y): the middle of its foot, 52 high.
export const mug = (k: Kit, x: number, y: number, c: string = C.tomato) => {
  k.L(ell(x + 27, y - 26, 13, 15, 0, 18), 5, c); const q: P[] = [[x - 25, y - 52], [x + 25, y - 52], [x + 22, y], [x - 22, y]]; k.S(q, c); k.box(q, 1.6);
};
// A phone. (x, y): its middle, 78 high.
export const phone = (k: Kit, x: number, y: number) => {
  k.S(rect(x - 21, y - 40, 42, 78), C.dark); k.S(rect(x - 16, y - 33, 32, 62), C.moon); k.box([[x - 21, y - 40], [x + 21, y - 40], [x + 21, y + 38], [x - 21, y + 38]], 1.5);
};
// A stemmed glass. (x, y): the middle of its foot, 86 high.
export const glass = (k: Kit, x: number, y: number, c: string = C.red) => {
  k.S([[x - 17, y - 72], [x + 17, y - 72], [x + 12, y - 40], [x - 12, y - 40]], mix(c, C.white, 0.1)); k.L([[x - 18, y - 86], [x - 12, y - 40], [x, y - 32], [x + 12, y - 40], [x + 18, y - 86]], 1.7); k.L([[x, y - 32], [x, y]], 2); k.L([[x - 15, y], [x + 15, y]], 2.2);
};
// A chest of three drawers. (x, y): the top left. w: its width. foot: the floor. open: the top drawer is out, and things go in at y + 34.
export const drawers = (k: Kit, x: number, y: number, w: number, foot = 890, open = false) => {
  const h = foot - 20 - y, d = (h - 24) / 3; k.S(rect(x + 8, foot - 22, 18, 22), C.hairA); k.S(rect(x + w - 26, foot - 22, 18, 22), C.hairA);
  k.S(rect(x, y, w, h), WOOD); k.S(rect(x - 10, y, w + 20, 16), TOP); k.box([[x, y + 16], [x + w, y + 16], [x + w, y + h], [x, y + h]], 2); k.box([[x - 10, y], [x + w + 10, y], [x + w + 10, y + 16], [x - 10, y + 16]], 1.8);
  [0, 1, 2].forEach((i) => { const a = y + 22 + i * d, out = open && i === 0;
    if (out) { k.S(rect(x + 8, a, w - 16, 26), C.dark); k.S(rect(x - 4, a + 24, w + 8, d - 14), mix(WOOD, C.white, 0.2)); k.box([[x - 4, a + 24], [x + w + 4, a + 24], [x + w + 4, a + d + 10], [x - 4, a + d + 10]], 1.8); k.S(ell(x + w / 2, a + 24 + d / 2 - 6, 9, 9), C.mustard); }
    else { k.box([[x + 10, a + 4], [x + w - 10, a + 4], [x + w - 10, a + d - 6], [x + 10, a + d - 6]], 1.5); k.S(ell(x + w / 2, a + d / 2, 9, 9), C.mustard); } });
};
// A board game seen from the side and a little above. (x, y): the middle of its front edge, 200 wide.
export const boardGame = (k: Kit, x: number, y: number) => {
  const q: P[] = [[x - 100, y], [x + 100, y], [x + 76, y - 40], [x - 76, y - 40]]; k.S(q, C.white); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { const f = (u: number, v: number): P => [x + (u - 3) * (33 - v * 4), y - v * 20]; k.S([f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)], C.tile); } k.box(q, 1.8);
  ([[-46, -10, C.tomato], [18, -22, C.mustard], [60, -8, C.jumper]] as const).forEach(([a, b, c]) => { const m: P[] = [[x + a - 11, y + b], [x + a + 11, y + b], [x + a + 3, y + b - 26], [x + a - 3, y + b - 26]]; k.S(m, c); k.S(ell(x + a, y + b - 30, 8, 8), c); k.box(m, 1.2); });
};

// ── SIGNS ──

// The three short lines by a cross child's head. (x, y): the child's face.
export const crossMarks = (k: Kit, x: number, y: number) => { const { L } = k; L([[x + 92, y - 58], [x + 112, y - 72]], 3); L([[x + 98, y - 36], [x + 122, y - 38]], 3); L([[x + 80, y - 76], [x + 88, y - 96]], 3); };

// ── THINGS FOR THE WORD PICTURES (art/wordPics.ts) ── about 200 across at s = 1, so they can be drawn large. (x, y): the middle of the foot.
type At = [k: Kit, x: number, y: number, s?: number];
const own = (k: Kit, x: number, y: number, s: number, draw: () => void) => at(k, 0, 0, x, y, s, draw);

export const appleNear = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const b = sm([[0, -150], [44, -168], [88, -146], [98, -92], [76, -30], [34, -2], [0, -10], [-34, -2], [-76, -30], [-98, -92], [-88, -146], [-44, -168]]);
  k.S(b, C.tomato); k.S(sm([[60, -150], [90, -132], [96, -90], [76, -34], [44, -8], [70, -60], [76, -110]]), C.red); k.S(ell(-52, -118, 16, 26, 0.5), mix(C.tomato, C.white, 0.5)); k.L([...b, b[0]], 2);
  k.L(sm([[0, -148], [4, -172], [16, -194]], false), 7, C.hairA); const leaf = sm([[14, -178], [40, -204], [78, -198], [52, -174]]); k.S(leaf, C.leaf); k.L([...leaf, leaf[0]], 1.6);
});
// A wedge of yellow cheese with holes.
export const cheeseNear = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const side: P[] = [[-104, -84], [104, -64], [104, 0], [-104, 0]], top: P[] = [[-104, -84], [24, -146], [104, -64]];
  k.S(top, mix(C.mustard, C.white, 0.45)); k.S(side, C.mustard); k.S([[-104, -18], [104, -14], [104, 0], [-104, 0]], mix(C.mustard, C.floorD, 0.45));
  const D = mix(C.mustard, C.dark, 0.28); [[-58, -46, 17, 14], [4, -30, 11, 9], [54, -42, 15, 12], [-14, -62, 8, 6]].forEach(([a, b, r, q]) => k.S(ell(a, b, r, q), D)); [[-8, -98, 17, 7], [46, -86, 12, 5]].forEach(([a, b, r, q]) => k.S(ell(a, b, r, q, -0.1), mix(C.mustard, C.dark, 0.12)));
  k.box(side, 2); k.L([[-104, -84], [24, -146], [104, -64]], 2);
});
// A round-topped loaf with one slice cut off and leaning on it.
export const bread = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const CRUST = mix(C.floorD, C.hairA, 0.3), CRUMB = mix(C.floor, C.white, 0.6), slice = (a: number, sx: number): P[] => sm([[a - 42 * sx, 0], [a - 44 * sx, -72], [a - 58 * sx, -96], [a - 38 * sx, -128], [a, -134], [a + 38 * sx, -128], [a + 58 * sx, -96], [a + 44 * sx, -72], [a + 42 * sx, 0]]);
  const loaf = sm([[-20, 0], [-22, -76], [-32, -104], [-10, -132], [70, -134], [122, -122], [132, -92], [120, -70], [118, 0]]); k.S(loaf, CRUST); k.L([...loaf, loaf[0]], 2);
  [34, 68, 100].forEach((a) => k.L([[a - 8, -126], [a + 6, -100]], 2.6, mix(CRUST, C.white, 0.35)));
  const one = slice(-18, 0.86); k.S(one, CRUST); k.place(-18, -8, 0.86, () => k.S(slice(0, 0.98), CRUMB)); k.L([...one, one[0]], 1.8);
  k.g.push(-82, 0, 1); k.S(sm([[-48, 0], [-34, -72], [-46, -100], [-22, -126], [20, -128], [50, -108], [44, -78], [36, -66], [28, 0]]), CRUST); k.S(sm([[-38, -10], [-24, -70], [-34, -98], [-16, -116], [16, -118], [38, -102], [34, -80], [26, -64], [18, -10]]), CRUMB);
  k.L([[-48, 0], [-34, -72], [-46, -100], [-22, -126], [20, -128], [50, -108], [44, -78], [36, -66], [28, 0], [-48, 0]], 1.8); [[-8, -40], [10, -76], [-12, -92], [6, -24]].forEach(([a, b]) => k.S(ell(a, b, 4, 3), mix(CRUMB, CRUST, 0.4))); k.g.pop();
});
export const bananaNear = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const b = sm([[-118, -112], [-104, -122], [-88, -84], [-44, -46], [14, -38], [70, -62], [98, -98], [112, -92], [104, -48], [62, -10], [4, 4], [-54, -8], [-96, -46]]);
  k.S(b, C.mustard); k.S(sm([[-100, -52], [-50, -20], [6, -10], [62, -24], [104, -56], [96, -34], [58, -8], [4, 4], [-54, -8]]), mix(C.mustard, C.floorD, 0.55)); k.L([...b, b[0]], 2);
  k.S(sm([[-120, -110], [-124, -138], [-112, -142], [-102, -120]]), C.hairA); k.S(ell(106, -96, 9, 8), C.hairA); k.L(sm([[-98, -78], [-52, -32], [10, -22], [72, -44]], false), 1.6, mix(C.mustard, C.hairA, 0.6));
});
// A round chocolate-chip biscuit with a bite out of it.
export const biscuitNear = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const B = mix(C.floorD, C.floor, 0.4), rim: P[] = ell(0, -100, 100, 98, 0, 40).filter(([a, b]) => Math.hypot(a - 84, b + 172) > 46), bite: P[] = [[42, -166], [38, -148], [52, -140], [60, -124], [78, -124]];
  const at0 = rim.findIndex(([a, b], i) => i > 0 && Math.hypot(a - rim[i - 1][0], b - rim[i - 1][1]) > 40), shape = [...rim.slice(at0), ...rim.slice(0, at0), ...bite];
  k.S(shape, B); k.L([...shape, shape[0]], 2); [[-48, -138, 13], [-8, -160, 10], [-60, -78, 11], [-14, -98, 14], [30, -66, 12], [58, -96, 9], [-24, -40, 11], [20, -124, 9], [24, -26, 8]].forEach(([a, b, r]) => k.S(ell(a, b, r, r * 0.85), C.hairA));
  [[104, -178], [116, -154], [92, -200]].forEach(([a, b], i) => k.S(ell(a, b, 5 - i, 4 - i * 0.6), B));
});
// A small car from the side, going right.
export const car = (k: Kit, x: number, y: number, s = 1, col: string = C.tomato) => own(k, x, y, s, () => {
  const body = sm([[-150, -34], [-152, -72], [-108, -88], [-72, -138], [36, -140], [78, -90], [138, -78], [152, -52], [150, -30], [0, -26]]);
  k.S(body, col); k.S([[-86, -90], [-60, -126], [-18, -127], [-18, -90]], C.tile); k.S([[-4, -90], [-4, -127], [30, -128], [58, -90]], C.tile); k.L([...body, body[0]], 2);
  k.box([[-86, -90], [-60, -126], [-18, -127], [-18, -90]], 1.6); k.box([[-4, -90], [-4, -127], [30, -128], [58, -90]], 1.6); k.L([[-12, -88], [-12, -34]], 1.5); k.L([[4, -72], [22, -72]], 3);
  k.S(ell(142, -62, 9, 11), C.moon); k.S(ell(-148, -62, 6, 9), C.red); [-86, 88].forEach((a) => { k.S(ell(a, -28, 32, 32), C.dark); k.S(ell(a, -28, 14, 14), C.shade); });
});
// A knitted hat with a pompom.
export const woollyHat = (k: Kit, x: number, y: number, s = 1, col: string = C.jumper) => own(k, x, y, s, () => {
  const dome = sm([[-92, -40], [-88, -108], [-48, -156], [0, -168], [48, -156], [88, -108], [92, -40]]); k.S(dome, col); k.clip(dome, () => k.S(rect(-110, -104, 220, 24), C.white)); k.L(sm([[-92, -40], [-88, -108], [-48, -156], [0, -168], [48, -156], [88, -108], [92, -40]], false), 2);
  k.S(ell(0, -184, 34, 32), C.white); k.L(ell(0, -184, 34, 32), 1.8); const band = sm([[-102, -46], [0, -36], [102, -46], [104, -4], [0, 6], [-104, -4]]); k.S(band, mix(col, C.white, 0.35)); k.L([...band, band[0]], 1.8);
  for (let i = -4; i < 5; i++) k.L([[i * 21, -38], [i * 21, 0]], 1.4);
});
export const key = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const G = C.mustard; k.S(ell(-78, -52, 52, 50), G); k.S(ell(-80, -52, 24, 23), C.board); k.S(rect(-32, -62, 160, 20), G); k.S(rect(74, -44, 16, 34), G); k.S(rect(106, -44, 18, 44), G);
  k.L([[-30, -62], [128, -62], [128, -42], [124, -42], [124, 0], [106, 0], [106, -42], [90, -42], [90, -10], [74, -10], [74, -42], [-30, -42]], 1.9); k.L(ell(-78, -52, 52, 50, 0, 30).slice(2, 29), 2); const r = ell(-80, -52, 24, 23); k.L([...r, r[0]], 1.7);
});
// An empty cardboard box with its flaps open.
export const cardboardBox = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const A = mix(C.floorD, C.shade, 0.3), B = mix(A, C.hairA, 0.35), D = mix(A, C.dark, 0.55); k.S([[-100, -124], [-54, -156], [130, -156], [92, -124]], D);
  k.S([[-54, -156], [130, -156], [150, -196], [-40, -196]], A); k.box([[-54, -156], [130, -156], [150, -196], [-40, -196]], 1.7); k.S([[92, -124], [130, -156], [130, -34], [92, 0]], B); k.box([[92, -124], [130, -156], [130, -34], [92, 0]], 1.8);
  k.S(rect(-100, -124, 192, 124), A); k.box([[-100, -124], [92, -124], [92, 0], [-100, 0]], 2); k.S([[-100, -124], [92, -124], [74, -82], [-122, -82]], mix(A, C.white, 0.25)); k.box([[-100, -124], [92, -124], [74, -82], [-122, -82]], 1.7);
  k.S([[-54, -156], [-100, -124], [-146, -140], [-98, -174]], mix(A, C.white, 0.12)); k.box([[-54, -156], [-100, -124], [-146, -140], [-98, -174]], 1.6);
});
// A chocolate bar half out of its red wrapper.
export const chocolate = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const H1 = mix(C.hairA, C.dark, 0.15), H2 = mix(C.hairA, C.floorD, 0.25); k.S(rect(-70, -210, 140, 130), H1); k.box([[-70, -210], [70, -210], [70, -80], [-70, -80]], 2);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const a = -60 + i * 64, b = -200 + j * 60; k.S(rect(a, b, 54, 48), H2); k.L([[a, b + 48], [a, b], [a + 54, b]], 1.5, mix(H2, C.white, 0.4)); }
  const foil: P[] = [[-82, -82], [-60, -98], [-40, -82], [-18, -100], [4, -84], [26, -100], [46, -82], [64, -98], [82, -82], [82, -62], [-82, -62]]; k.S(foil, C.shade); k.L(foil.slice(0, 9), 1.6);
  k.S(rect(-80, -70, 160, 70), C.tomato); k.S(rect(-80, -46, 160, 22), C.mustard); k.box([[-80, -70], [80, -70], [80, 0], [-80, 0]], 2);
});
// Where a thought goes. (x, y): its middle. Two bubbles lead to (tx, ty), the head.
export const thought = (k: Kit, x: number, y: number, w: number, h: number, to: P) => {
  const n = 11, puff: P[] = Array.from({ length: n * 6 }, (_, i) => { const a = (i / (n * 6)) * Math.PI * 2, r = 1 + 0.07 * Math.abs(Math.sin((a * n) / 2)); return [x + Math.cos(a) * w * r, y + Math.sin(a) * h * r]; });
  k.S(puff, C.white); k.L([...puff, puff[0]], 2.2); [[0.42, 17], [0.72, 11]].forEach(([t, r]) => { const e = ell(x + (to[0] - x) * (0.5 + t / 2), y + (to[1] - y) * (0.5 + t / 2), r, r * 0.9); k.S(e, C.white); k.L([...e, e[0]], 2); });
};
// Toy bricks: four of them, the top one balanced.
export const bricks = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => ([[-62, 0, C.tomato], [2, 0, C.teal], [-32, -62, C.mustard], [-26, -124, C.jumper]] as const).forEach(([a, b, c]) => { k.S(rect(a, b - 60, 60, 60), c); k.box([[a, b - 60], [a + 60, b - 60], [a + 60, b], [a, b]], 1.9); }));
export const snowflake = (k: Kit, x: number, y: number, r: number) => [0, 1, 2].forEach((i) => { const a = (i * Math.PI) / 3 + 0.2; k.L([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 4, C.white); });
// One splash of paint, 200 across: for a colour word. (x, y): its middle.
export const splash = (k: Kit, x: number, y: number, s: number, col: string) => own(k, x, y, s, () => {
  const b = sm([[-60, -74], [-20, -96], [14, -70], [58, -98], [74, -52], [112, -30], [82, 8], [98, 52], [48, 60], [22, 98], [-14, 68], [-62, 86], [-74, 38], [-112, 14], [-80, -20], [-96, -56]]);
  k.S(b, col); k.S(ell(-32, -34, 24, 12, -0.5), mix(col, C.white, 0.5)); k.L([...b, b[0]], 2); [[-108, -86, 11], [116, -78, 9], [104, 92, 12], [-92, 98, 8]].forEach(([a, c, r]) => { k.S(ell(a, c, r, r), col); k.L([...ell(a, c, r, r), [a + r, c]], 1.5); });
});
// An easel with a big sheet on it. (x, y): the middle of its foot. The sheet is 300 by 260, its middle 330 above the foot.
export const easel = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  k.tube([[-20, -500], [-150, 0]], [9, 9], C.hairA, 1.6); k.tube([[20, -500], [150, 0]], [9, 9], C.hairA, 1.6); k.S(rect(-170, -196, 340, 20), C.floorD); k.box([[-170, -196], [170, -196], [170, -176], [-170, -176]], 1.8);
  k.S(rect(-150, -456, 300, 260), C.white); k.box([[-150, -456], [150, -456], [150, -196], [-150, -196]], 2);
});
// Outside at the start or the end of the day: a hill, a low sun, or a moon and stars. Fills the whole picture.
export const outside = (k: Kit, time: "morning" | "evening") => {
  const up = time === "morning", sky = up ? mix(C.moon, C.pink, 0.35) : C.night; k.S(rect(-10, -10, 1100, 1020), sky);
  if (up) { for (let i = 0; i < 9; i++) { const a = Math.PI + ((i + 0.5) * Math.PI) / 9; k.L([[330 + Math.cos(a) * 200, 620 + Math.sin(a) * 200], [330 + Math.cos(a) * 262, 620 + Math.sin(a) * 262]], 9, C.mustard); } k.S(ell(330, 620, 160, 160, 0, 40), C.mustard); k.L(ell(330, 620, 160, 160, 0, 40).slice(20, 40), 2.4); }
  else { k.S(ell(300, 230, 96, 96, 0, 36), C.moon); k.S(ell(346, 204, 82, 82, 0, 36), sky); [[560, 130], [720, 260], [900, 120], [150, 420], [480, 330], [960, 360]].forEach(([a, b], i) => k.S(ell(a, b, 7 + (i % 3), 7 + (i % 3), 0, 10), C.moon)); }
  const hill = sm([[-60, 700], [240, 640], [620, 690], [1140, 620], [1140, 1100], [-60, 1100]]); k.S(hill, up ? GRASS : mix(GRASS_D, C.night, 0.45)); k.L([[-20, 692], [240, 640], [620, 690], [1100, 626]], 2.4);
};
// An open book held up in front of a reader: its two red covers, seen from the back. (x, y): the foot of its spine; 280 wide, 170 tall.
export const bookHeld = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => ([-1, 1] as const).forEach((d) => {
  k.S([[0, -158], [d * 134, -174], [d * 134, -12], [0, 4]], C.white); const c: P[] = [[0, -150], [d * 140, -168], [d * 140, 0], [0, 14]]; k.S(c, d < 0 ? C.tomato : C.red); k.box(c, 2);
  if (d < 0) { k.S(rect(-104, -118, 70, 60), C.mustard); k.box([[-104, -118], [-34, -118], [-34, -58], [-104, -58]], 1.6); }
}));
// A brown dog sitting, facing us, with floppy ears and a red collar; 330 tall. The running one is `dog`.
export const dogSitting = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const { S, L } = k, DOG = mix(C.hairA, C.floorD, 0.55), DARK = mix(DOG, C.dark, 0.35), PALE = mix(DOG, C.white, 0.6);
  k.tube([[74, -30], [124, -52], [142, -104]], [15, 13, 9], DOG, 1.8);
  const body = sm([[-44, -190], [44, -190], [74, -110], [92, -40], [84, -4], [-84, -4], [-92, -40], [-74, -110]]); S(body, DOG); L([...body, body[0]], 2); S(sm([[-30, -176], [30, -176], [36, -110], [0, -76], [-36, -110]]), PALE);
  ([-1, 1] as const).forEach((d) => { S(ell(d * 72, -34, 34, 36), DOG); L(ell(d * 72, -34, 34, 36, 0, 26).slice(d < 0 ? 5 : 0, d < 0 ? 22 : 8), 1.8); k.tube([[d * 26, -110], [d * 28, -50], [d * 28, -14]], [18, 17, 17], DOG, 1.8); const paw = ell(d * 32, -8, 27, 14); S(paw, PALE); L([...paw, paw[0]], 1.8); [-7, 5].forEach((q) => L([[d * 32 + q, -14], [d * 32 + q, -4]], 1.4)); });
  S(sm([[-52, -196], [0, -184], [52, -196], [50, -178], [0, -166], [-50, -178]]), C.tomato); S(ell(0, -162, 11, 11), C.mustard); L([...ell(0, -162, 11, 11), [11, -162]], 1.5);
  const head = sm([[-62, -262], [-48, -314], [0, -330], [48, -314], [62, -262], [50, -212], [0, -192], [-50, -212]]); S(head, DOG); L([...head, head[0]], 2);
  S(ell(0, -226, 38, 29), PALE); ([-1, 1] as const).forEach((d) => { const ear = sm([[d * 40, -318], [d * 72, -318], [d * 92, -258], [d * 78, -222], [d * 58, -250]]); S(ear, DARK); L([...ear, ear[0]], 1.8); S(ell(d * 24, -268, 6.5, 8), C.dark); });
  S(ell(0, -240, 13, 9), C.dark); L(sm([[-20, -222], [-8, -214], [0, -224], [8, -214], [20, -222]], false), 2.2); S(sm([[-8, -214], [8, -214], [7, -196], [0, -190], [-7, -196]]), C.pink); L(sm([[-8, -214], [-7, -196], [0, -190], [7, -196], [8, -214]], false), 1.5);
});
// A closed book standing up, turned a little, with a sun on its red cover.
export const bookClosed = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  k.S([[-86, -10], [70, 4], [104, -14], [104, -216], [70, -204], [-86, -218]], C.white); k.S([[70, -204], [104, -216], [104, -14], [70, 4]], C.shade); [78, 86, 95].forEach((a, i) => k.L([[a, -204 - i * 3], [a, 0 - i * 5]], 1.1, C.floorD));
  const back: P[] = [[70, -210], [112, -224], [112, -14], [104, -10], [104, -214], [76, -204]]; k.S(back, C.red); const c: P[] = [[-92, -222], [74, -210], [74, 8], [-92, -6]]; k.S(c, C.tomato); k.S([[-92, -222], [-66, -220], [-66, -4], [-92, -6]], C.red); k.box(c, 2); k.L([[-66, -220], [-66, -4]], 1.7); k.box([[74, -210], [112, -224], [112, -14], [74, 8]], 1.8);
  k.S(ell(6, -128, 34, 34), C.mustard); k.L([...ell(6, -128, 34, 34), [40, -128]], 1.7); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.L([[6 + Math.cos(a) * 42, -128 + Math.sin(a) * 42], [6 + Math.cos(a) * 54, -128 + Math.sin(a) * 54]], 4, C.mustard); } k.L([[-26, -46], [40, -41]], 5, C.white); k.L([[-12, -28], [26, -25]], 5, C.white);
});
// A phone near enough to see what is on it: coloured squares, a camera and a round button. (x, y): the middle of its foot; 210 tall.
export const phoneNear = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const shell = sm([[-56, -196], [-46, -208], [46, -208], [56, -196], [56, -12], [46, 0], [-46, 0], [-56, -12]]); k.S(shell, C.dark); k.S(rect(-46, -184, 92, 150), C.night); k.S(ell(0, -196, 4, 4), C.grey); k.S(ell(0, -16, 9, 9), C.shade);
  [C.tomato, C.mustard, C.tile, C.leaf, C.pink, C.white, C.mustard, C.tile, C.tomato].forEach((c, i) => { const a = -38 + (i % 3) * 27, b = -172 + Math.floor(i / 3) * 30; k.S(rect(a, b, 21, 21), c); }); k.S(ell(-20, -56, 11, 11), C.leaf); k.S(ell(20, -56, 11, 11), C.tomato); k.L([...shell, shell[0]], 1.8);
});
// A full glass of milk, round at the rim, beside a milk bottle. (x, y): the middle of the foot; 230 wide.
export const milkAndBottle = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const MILK = C.white, GLASS = mix(C.tile, C.white, 0.55), low = mix(C.white, C.shade, 0.55);
  const bottle = sm([[-94, 0], [-98, -110], [-88, -146], [-66, -172], [-64, -204], [-24, -204], [-22, -172], [0, -146], [10, -110], [6, 0]]); k.S(bottle, GLASS); k.S(sm([[-90, -4], [-94, -108], [-84, -142], [-62, -168], [-26, -168], [-4, -142], [6, -108], [2, -4]]), MILK); k.S(rect(-88, -20, 88, 16), low);
  k.L([...bottle, bottle[0]], 2); k.S(sm([[-70, -222], [-18, -222], [-14, -200], [-74, -200]]), C.tomato); k.L([[-70, -222], [-18, -222], [-14, -200], [-74, -200], [-70, -222]], 1.8); k.S(rect(-94, -96, 100, 40), C.jumper); k.S(ell(-44, -76, 13, 13), C.white);
  k.S([[20, -124], [34, -2], [96, -2], [112, -124]], GLASS); k.S([[23, -102], [34, -4], [96, -4], [109, -102]], MILK); k.S([[32, -20], [34, -4], [96, -4], [98, -20]], low); k.S(ell(66, -102, 43, 9), mix(C.white, "#ffffff", 0.6)); k.L(ell(66, -102, 43, 9), 1.4);
  k.L([[20, -124], [34, -2]], 2); k.L([[112, -124], [96, -2]], 2); k.L([[34, -2], [96, -2]], 2); k.L([...ell(66, -124, 46, 10), [112, -124]], 1.8);
});
// ── THINGS FOR THE STAGE 3 WORDS ── (x, y) is the middle of the foot unless it says so; about 200 across at s = 1.
const shape = (k: Kit, pts: P[], col: string, w = 2) => { k.S(pts, col); k.L([...pts, pts[0]], w); };
const slab = (k: Kit, pts: P[], col: string, w = 2) => { k.S(pts, col); k.box(pts, w); };
// Music: three notes. (x, y): their middle.
export const notes = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => {
  const one = (a: number, b: number, c: string) => { k.S(ell(a, b, 17, 12, -0.3), c); k.S(rect(a + 11, b - 62, 5, 62), c); k.S([[a + 11, b - 62], [a + 38, b - 44], [a + 34, b - 26], [a + 16, b - 42]], c); };
  one(-70, 40, C.teal); one(58, 10, C.tomato); k.S(ell(-22, -30, 17, 12, -0.3), C.jumper); k.S(ell(28, -40, 17, 12, -0.3), C.jumper); k.S(rect(-11, -98, 5, 68), C.jumper); k.S(rect(39, -108, 5, 68), C.jumper); k.S([[-11, -98], [44, -108], [44, -92], [-11, -82]], C.jumper);
});
// Water from side to side, waves on top. y: the top of the waves.
export const water = (k: Kit, y: number, dark = false) => { const w: P[] = [[-20, 1020], [-20, y]]; for (let i = 0; i <= 14; i++) w.push([-20 + i * 82, y + (i % 2 ? -16 : 12)]); const top = sm(w.slice(1), false); k.S([...top, [1140, 1020], [-20, 1020]], dark ? C.tileD : C.tile); k.L(top, 2.4, C.white); for (let i = 0; i < 6; i++) { const a = 80 + ((i * 317) % 860), b = y + 70 + i * 44; k.L(sm([[a, b], [a + 26, b - 10], [a + 52, b], [a + 78, b - 10]], false), 3, C.white); } };
// One big back tooth.
export const tooth = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { const t = sm([[-78, -190], [-40, -214], [0, -198], [40, -214], [78, -190], [82, -130], [62, -76], [50, -8], [30, -6], [18, -70], [0, -86], [-18, -70], [-30, -6], [-50, -8], [-62, -76], [-82, -130]]); shape(k, t, "#fffaf0"); k.S(sm([[52, -190], [68, -170], [66, -110], [50, -80], [56, -130]]), C.shade); k.L(sm([[-50, -178], [-58, -150], [-54, -124]], false), 5, "#ffffff"); });
export const toothbrush = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, sm([[-140, -26], [30, -24], [96, -30], [142, -30], [142, -8], [96, -8], [30, -4], [-140, -2]]), C.tomato); for (let i = 0; i < 6; i++) slab(k, rect(66 + i * 12, -62, 11, 34), i % 2 ? C.tile : C.white, 1.2); k.S(sm([[62, -66], [80, -84], [98, -74], [116, -86], [140, -66], [120, -58], [82, -58]]), "#ffffff"); k.L(sm([[62, -66], [80, -84], [98, -74], [116, -86], [140, -66]], false), 1.6); });
// A bar of soap with bubbles.
export const soapBar = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, sm([[-96, -14], [-92, -62], [-60, -78], [60, -78], [92, -62], [96, -14], [70, -2], [-70, -2]]), C.pink); k.S(ell(0, -46, 56, 20), mix(C.pink, C.white, 0.45)); foam(k, [[-84, -92, 24], [-48, -112, 30], [74, -88, 26], [104, -62, 18], [-104, -58, 16]]); [[-10, -150, 20], [52, -166, 14], [22, -200, 10]].forEach(([a, b, r]) => { shape(k, ell(a, b, r, r), mix(C.tile, C.white, 0.7), 1.5); k.S(ell(a - r * 0.35, b - r * 0.35, r * 0.25, r * 0.25), "#ffffff"); }); });
// A towel over a rail. (x, y): the middle of the rail.
export const towelRail = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { slab(k, rect(-130, -8, 260, 14), C.hairA); slab(k, [[-82, -12], [82, -12], [88, 200], [-86, 200]], "#fffaf0"); [40, 66, 150].forEach((b) => k.S(rect(-84, b, 170, 15), C.tomato)); for (let i = 0; i < 12; i++) k.L([[-82 + i * 15, 200], [-83 + i * 15, 216]], 2); });
export const comb = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { slab(k, rect(-60, -16, 120, 16), C.jumper, 1.6); for (let i = 0; i < 10; i++) k.S(rect(-58 + i * 12.6, 0, 6, 26), C.jumper); });
// The striped T-shirt, spread out. how: clean and shining, dirty, or wet through. (x, y): its middle.
export const tee = (k: Kit, x: number, y: number, how: "clean" | "dirty" | "wet", s = 1) => own(k, x, y, s, () => {
  const t: P[] = [[-34, -100], [0, -86], [34, -100], [72, -84], [116, -30], [80, -4], [64, -26], [66, 98], [-66, 98], [-64, -26], [-80, -4], [-116, -30], [-72, -84]], ink = how === "wet" ? C.tileD : C.tomato; k.S(t, how === "wet" ? mix(C.tile, C.white, 0.55) : "#fffaf0"); k.clip(t, () => [-60, -20, 20, 60].forEach((b) => k.S(rect(-130, b, 260, 18), ink))); k.box(t, 2.2);
  if (how === "dirty") { [[-20, -30, 26, 20], [30, 30, 30, 22], [-36, 60, 20, 16], [44, -56, 14, 11], [84, -30, 12, 9], [4, 82, 12, 9]].forEach(([a, b, c, d]) => k.S(sm([[a - c, b], [a - c * 0.6, b - d], [a, b - d * 0.7], [a + c * 0.5, b - d * 1.1], [a + c, b], [a + c * 0.4, b + d], [a - c * 0.3, b + d * 0.8]]), C.hairA)); }
  if (how === "clean") [[-116, -96, 20], [120, -84, 26], [104, 60, 18], [-108, 54, 24]].forEach(([a, b, r]) => k.S([[a, b - r], [a + r * 0.24, b - r * 0.24], [a + r, b], [a + r * 0.24, b + r * 0.24], [a, b + r], [a - r * 0.24, b + r * 0.24], [a - r, b], [a - r * 0.24, b - r * 0.24]], C.mustard));
  if (how === "wet") { [[-50, 124], [-18, 136], [16, 122], [50, 138], [-34, 160], [30, 168]].forEach(([a, b]) => drop(k, a, b, 1)); k.S(ell(0, 206, 110, 18), C.tile); k.L(ell(0, 206, 110, 18), 1.6); }
});
// A drop of water. (x, y): its middle.
export const drop = (k: Kit, x: number, y: number, s = 1, col: string = C.tileD) => { const d = sm([[x, y - 15 * s], [x + 8 * s, y + 1 * s], [x + 5 * s, y + 10 * s], [x - 5 * s, y + 10 * s], [x - 8 * s, y + 1 * s]]); k.S(d, col); };
// Pyjamas laid out: a striped top and trousers. (x, y): the middle.
export const pyjamas = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { const B = "#8fb8c9", leg: P[] = [[-50, 10], [50, 10], [66, 136], [16, 136], [0, 50], [-16, 136], [-66, 136]], top: P[] = [[-28, -130], [0, -120], [28, -130], [62, -114], [128, -22], [96, -2], [62, -46], [62, 14], [-62, 14], [-62, -46], [-96, -2], [-128, -22], [-62, -114]];
  slab(k, leg, B, 2.2); k.S(top, B); k.clip(top, () => [-104, -70, -36, -2].forEach((b) => k.S(rect(-140, b, 280, 14), C.white))); k.box(top, 2.2); [-88, -52, -16].forEach((b) => shape(k, ell(0, b, 7, 7), C.mustard, 1.3)); });
export const pillowBig = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, sm([[-120, -112], [-60, -100], [60, -100], [120, -112], [112, -56], [122, 0], [60, -10], [-60, -10], [-122, 0], [-112, -56]]), "#fffaf0", 2.4); [[-104, -100, -66, -78], [104, -100, 66, -78], [-104, -12, -66, -32], [104, -12, 66, -32]].forEach(([a, b, c, d]) => k.L([[a, b], [c, d]], 1.6)); k.S(sm([[-60, -18], [60, -18], [104, -10], [60, -12], [-60, -12], [-100, -8]]), C.shade); });
// A folded patchwork blanket.
export const blanket = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { [0, 1, 2].forEach((i) => { const b = -i * 38; shape(k, sm([[-108, b - 4], [-116, b - 20], [-108, b - 38], [104, b - 38], [112, b - 20], [104, b - 2]]), i === 1 ? C.tomato : C.mustard); }); k.S([[-108, -112], [104, -112], [70, -164], [-76, -164]], C.mustard); k.box([[-108, -112], [104, -112], [70, -164], [-76, -164]], 2); [[-60, -146, C.teal], [0, -146, C.tomato], [40, -134, C.jumper], [-30, -124, C.pink]].forEach(([a, b, c]) => k.S(rect(a as number, b as number, 34, 14), c as string)); for (let i = 0; i < 14; i++) k.L([[-104 + i * 16, 0], [-105 + i * 16, 12]], 2.4, C.floorD); });
// Breakfast things
export const eggs = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { const e = (a: number, col: string): P[] => { const o = sm([[a, -128], [a + 40, -84], [a + 46, -40], [a + 24, -4], [a - 24, -4], [a - 46, -40], [a - 40, -84]]); shape(k, o, col); k.S(ell(a - 18, -82, 8, 16, 0.3), "#ffffff"); return o; }; e(-52, "#fffaf0"); e(48, mix(C.floorD, C.white, 0.45)); });
export const butter = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, sm([[-140, -16], [140, -16], [112, 0], [-112, 0]]), C.white); const Y = mix(C.mustard, C.white, 0.55); slab(k, rect(-96, -76, 160, 60), Y); slab(k, [[-96, -76], [-70, -102], [90, -102], [64, -76]], mix(Y, "#ffffff", 0.45)); slab(k, [[64, -76], [90, -102], [90, -42], [64, -16]], mix(Y, C.mustard, 0.35)); slab(k, [[-118, -70], [-104, -72], [-102, -16], [-116, -14]], Y, 1.6); k.S([[-134, -96], [-20, -124], [-14, -114], [-128, -82]], C.grey); });
const jar = (k: Kit, col: string, lid: string) => { shape(k, sm([[-66, -150], [66, -150], [80, -120], [82, -20], [62, -2], [-62, -2], [-82, -20], [-80, -120]]), col, 2.2); k.S(sm([[-62, -128], [-50, -132], [-52, -30], [-64, -30]]), mix(col, "#ffffff", 0.45)); slab(k, rect(-70, -182, 140, 34), lid, 2); };
export const honey = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { jar(k, C.mustard, C.hairA); shape(k, ell(4, -74, 48, 38), "#fffaf0", 1.6); k.S(ell(4, -70, 24, 17), C.mustard); [-8, 4, 16].forEach((a) => k.S(rect(a, -86, 6, 32), C.dark)); shape(k, ell(-6, -94, 11, 7, 0.5), C.white, 1.1); shape(k, ell(12, -94, 11, 7, -0.5), C.white, 1.1); k.tube([[88, -214], [122, -120]], [5, 5], C.floorD, 1.4); shape(k, ell(128, -92, 18, 30, -0.3), C.floorD, 1.6); [-104, -92, -80].forEach((b) => k.L([[112, b], [144, b - 8]], 1.6)); k.S(sm([[120, -64], [138, -66], [134, -30], [128, -14], [122, -30]]), C.mustard); });
export const jam = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { jar(k, C.red, "#fffaf0"); [-58, -30, -2, 26, 52].forEach((a) => k.S(rect(a, -182, 12, 34), C.tomato)); shape(k, ell(0, -72, 50, 42), "#fffaf0", 1.6); const b = sm([[-24, -88], [0, -94], [24, -88], [20, -62], [0, -42], [-20, -62]]); shape(k, b, C.tomato, 1.6); k.S([[-20, -92], [-8, -102], [0, -94], [8, -104], [20, -92], [0, -84]], C.leaf); [[-8, -74], [8, -74], [0, -60]].forEach(([p, q]) => k.S(ell(p, q, 2.2, 3), C.white)); });
export const ham = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { const P2 = C.pink; shape(k, sm([[-150, -14], [150, -14], [118, 2], [-118, 2]]), C.white); shape(k, sm([[-110, -60], [-76, -122], [0, -138], [70, -122], [104, -72], [92, -22], [20, -10], [-70, -14]]), C.hairA, 2.2); shape(k, sm([[-96, -58], [-66, -108], [0, -122], [58, -110], [88, -70], [78, -30], [16, -20], [-62, -24]]), "#fffaf0", 1.6); shape(k, sm([[-82, -58], [-56, -98], [0, -110], [50, -100], [74, -68], [64, -38], [14, -30], [-54, -34]]), P2, 1.4); shape(k, ell(-6, -68, 17, 14), "#fffaf0", 1.5); k.S(ell(-6, -68, 8, 7), C.shade); });
// Cutlery, standing upright. (x, y): the foot of the handle; 230 tall.
const GREY = mix(C.grey, C.white, 0.35);
export const spoonUp = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { k.tube([[0, -4], [0, -80], [0, -150]], [10, 7, 6], GREY, 1.8); shape(k, ell(0, -188, 32, 44), GREY, 2.2); k.S(ell(-4, -186, 20, 30), mix(GREY, C.dark, 0.14)); k.S(ell(-10, -200, 6, 12, 0.2), "#ffffff"); });
export const fork = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { k.tube([[0, -4], [0, -80], [0, -150]], [10, 7, 6], GREY, 1.8); shape(k, [...sm([[-34, -176], [-26, -152], [0, -140], [26, -152], [34, -176]], false), [34, -236], [24, -236], [22, -180], [6, -180], [5, -236], [-5, -236], [-6, -180], [-22, -180], [-24, -236], [-34, -236]], GREY, 1.8); });
export const knife = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, sm([[-14, -2], [-15, -92], [15, -92], [14, -2]]), C.hairA); k.S(ell(0, -30, 4, 4), C.mustard); k.S(ell(0, -66, 4, 4), C.mustard); shape(k, [[-15, -94], [15, -94], ...sm([[17, -160], [12, -206], [-6, -236]], false), [-15, -230]], GREY); });
// A white plate from above. (x, y): its middle.
export const plateTop = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, ell(0, 0, 110, 110, 0, 40), "#fffaf0", 2.4); k.S(ell(0, 0, 76, 76, 0, 36), C.shade); k.S(ell(-2, -3, 73, 73, 0, 36), "#fffaf0"); k.L([...ell(0, 0, 97, 97, 0, 40), [97, 0]], 5, C.jumper); });
// A cup of black coffee on a saucer, steaming.
export const coffee = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, sm([[-120, -20], [120, -20], [86, 0], [-86, 0]]), C.white); k.tube([[66, -104], [112, -100], [104, -56], [62, -46]], [9, 9, 9, 9], C.white, 1.8); shape(k, sm([[-78, -122], [78, -122], [70, -56], [40, -14], [-40, -14], [-70, -56]]), C.white, 2.2); shape(k, ell(0, -122, 78, 19), mix(C.white, C.shade, 0.5), 2); k.S(ell(0, -119, 66, 13), C.hairC); k.place(0, -146, 1.5, () => steam(k, 0, 0)); });
// Milk being poured from the bottle into a glass. (x, y): the glass's foot.
export const pouring = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { k.S(sm([[-6, -204], [8, -206], [6, -110], [4, -40], [-8, -40], [-6, -110]]), "#ffffff"); k.S([[-44, -72], [44, -72], [36, -2], [-36, -2]], "#ffffff"); k.S(ell(0, -72, 44, 9), C.white); k.L([[-54, -130], [-38, -2]], 2.2); k.L([[54, -130], [38, -2]], 2.2); k.L([[-38, -2], [38, -2]], 2.2); k.L([...ell(0, -130, 54, 11), [54, -130]], 1.8);
  const r = -2.1, T = (a: P[]): P[] => a.map(([p, q]) => [28 + p * Math.cos(r) - q * Math.sin(r), -222 + p * Math.sin(r) + q * Math.cos(r)]); const b = T([[-20, 0], [20, 0], [22, 34], [48, 62], [52, 190], [-52, 190], [-48, 62], [-22, 34]]); shape(k, b, mix(C.tile, C.white, 0.55), 2.2); k.S(T([[-10, 20], [18, 20], [40, 66], [44, 182], [-40, 182], [-30, 80]]), "#fffaf0"); k.S(T([[-50, 90], [50, 90], [51, 134], [-51, 134]]), C.jumper); });
// ── PLACES ── fronts and streets, standing on y.
// A shop: striped awning, a big window of food, a door. 520 wide, 460 tall.
export const shop = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { slab(k, rect(-250, -430, 500, 430), mix(C.pink, C.white, 0.2)); slab(k, rect(-266, -452, 532, 30), C.teal); slab(k, rect(-222, -262, 268, 180), mix(C.tile, C.white, 0.45)); [0, 1, 2].forEach((i) => crate(k, -214 + i * 86, -84, 78, [C.tomato, C.leaf, C.mustard][i], 15)); k.S(rect(-232, -84, 288, 18), C.hairA); slab(k, rect(88, -262, 122, 262), C.teal); slab(k, rect(106, -240, 86, 120), mix(C.tile, C.white, 0.45), 1.6); k.S(ell(190, -100, 7, 7), C.mustard);
  for (let i = 0; i < 10; i++) { const a = -260 + i * 52; k.S([[a + 6, -372], [a + 48, -372], [a + 52, -290], [a, -290]], i % 2 ? "#fffaf0" : C.tomato); k.S(ell(a + 26, -290, 26, 18), i % 2 ? "#fffaf0" : C.tomato); } k.L([[-254, -372], [252, -372]], 2.4); });
export const slide = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { [-150, -90].forEach((a) => k.tube([[a, 0], [a + 10, -290]], [9, 9], C.hairA, 1.8)); [-50, -110, -170, -230].forEach((b) => k.tube([[-146, b], [-84, b]], [6, 6], C.floorD, 1.4)); slab(k, rect(-156, -262, 92, 16), C.hairA); k.tube([[-70, -256], [10, -190], [90, -70], [190, -24]], [22, 22, 22, 20], C.tomato, 2.2); k.L(sm([[-66, -260], [14, -196], [92, -78], [186, -32]], false), 4, mix(C.tomato, C.white, 0.45)); });
// A flower. (x, y): the ground; 130 tall.
export const flower = (k: Kit, x: number, y: number, col: string, s = 1) => own(k, x, y, s, () => { k.L(sm([[0, 0], [4, -40], [0, -92]], false), 6, C.leaf); k.S(ell(20, -34, 20, 9, -0.5), C.leaf); k.S(ell(-18, -48, 20, 9, 0.5), C.leaf); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.S(ell(Math.cos(a) * 20, -104 + Math.sin(a) * 20, 14, 14), col); } k.S(ell(0, -104, 12, 12), col === C.mustard ? C.hairA : C.mustard); });
export const fence = (k: Kit, x: number, y: number, w: number, s = 1) => own(k, x, y, s, () => { [-76, -34].forEach((b) => k.S(rect(0, b, w, 14), C.white)); for (let a = 8; a < w - 20; a += 46) slab(k, [[a, 0], [a, -92], [a + 14, -112], [a + 28, -92], [a + 28, 0]], C.white, 1.5); });
// ── GETTING ABOUT ── facing right.
const wheel = (k: Kit, x: number, y: number, r: number) => { shape(k, ell(x, y, r, r, 0, 30), C.dark); k.S(ell(x, y, r * 0.5, r * 0.5), C.shade); };
export const busSide = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, sm([[-240, -214], [-226, -236], [220, -236], [240, -206], [244, -60], [236, -34], [-236, -34], [-244, -60]]), C.mustard, 2.4); k.S(rect(-242, -92, 486, 16), C.tomato); [0, 1, 2, 3].forEach((i) => slab(k, rect(-216 + i * 84, -204, 70, 74), mix(C.tile, C.white, 0.4), 1.7)); slab(k, rect(126, -204, 54, 166), mix(C.tile, C.white, 0.4), 1.8); k.L([[153, -204], [153, -38]], 1.6); slab(k, [[194, -204], [226, -200], [234, -126], [194, -126]], mix(C.tile, C.white, 0.4), 1.7); shape(k, ell(236, -62, 8, 11), C.white, 1.4); wheel(k, -140, -34, 36); wheel(k, 84, -34, 36); });
export const train = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { k.S(rect(-320, -10, 640, 8), C.hairA); for (let a = -310; a < 310; a += 40) k.S(rect(a, -4, 20, 12), C.floorD); const car = (a: number, w: number) => { slab(k, rect(a, -150, w, 116), C.jumper, 2.2); k.S(rect(a - 8, -166, w + 16, 18), C.teal); for (let i = 0; i < 2; i++) slab(k, rect(a + 16 + i * (w / 2 - 6), -132, w / 2 - 28, 48), mix(C.tile, C.white, 0.5), 1.6); wheel(k, a + 32, -30, 20); wheel(k, a + w - 32, -30, 20); };
  car(-310, 170); k.S(rect(-140, -56, 26, 10), C.dark); car(-116, 170); k.S(rect(54, -56, 26, 10), C.dark); slab(k, rect(78, -186, 84, 150), C.tomato, 2.2); slab(k, rect(94, -166, 52, 54), mix(C.tile, C.white, 0.5), 1.6); k.S(rect(68, -204, 104, 20), C.teal); shape(k, sm([[160, -128], [270, -128], [292, -104], [292, -40], [160, -40]]), C.tomato, 2.2); slab(k, [[220, -128], [226, -178], [212, -190], [264, -190], [250, -178], [254, -128]], C.dark, 1.8); k.S(rect(190, -128, 10, 88), C.mustard); shape(k, ell(292, -88, 10, 13), C.mustard, 1.5); slab(k, [[284, -42], [318, -14], [270, -14]], C.dark, 1.6); wheel(k, 120, -34, 26); wheel(k, 190, -28, 20); wheel(k, 246, -28, 20); [[250, -226, 22], [214, -252, 28], [164, -276, 34]].forEach(([a, b, r]) => shape(k, ell(a, b, r, r * 0.8), "#fffaf0", 1.7)); });
export const bicycle = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { [-92, 92].forEach((a) => { for (let i = 0; i < 6; i++) { const q = (i * Math.PI) / 6; k.L([[a - Math.cos(q) * 56, -62 - Math.sin(q) * 56], [a + Math.cos(q) * 56, -62 + Math.sin(q) * 56]], 1.2, C.grey); } k.L([...ell(a, -62, 58, 58, 0, 36), [a + 58, -62]], 9, C.dark); }); const t = (a: P, b: P) => k.L([a, b], 10, C.tomato); t([-92, -62], [-40, -150]); t([-92, -62], [0, -58]); t([-40, -150], [0, -58]); t([-36, -140], [66, -146]); t([0, -58], [66, -146]); t([92, -62], [60, -172]); k.L([[-40, -150], [-46, -174]], 7, C.dark); k.S(sm([[-80, -182], [-24, -184], [-14, -174], [-40, -168], [-78, -170]]), C.hairA); k.L(sm([[60, -172], [64, -190], [94, -196], [106, -178]], false), 8, C.dark); shape(k, ell(0, -58, 15, 15), C.mustard, 1.6); k.L([[0, -58], [16, -28]], 5, C.dark); k.L([[4, -26], [30, -28]], 6, C.dark); });
// A bus stop: a shelter with a bench, and a sign with a bus on it. No words.
export const busStop = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { k.S(rect(-190, -270, 270, 270), mix(C.tile, C.white, 0.6)); [-196, 72].forEach((a) => slab(k, rect(a, -276, 14, 276), C.teal, 1.8)); slab(k, rect(-214, -300, 316, 28), C.teal); slab(k, rect(-160, -84, 206, 18), C.floorD); [-140, 20].forEach((a) => slab(k, rect(a, -66, 12, 66), C.hairA, 1.6)); slab(k, rect(166, -300, 14, 300), C.grey, 1.8); shape(k, ell(173, -318, 62, 62, 0, 30), C.jumper, 2.2); k.place(171, -286, 0.2, () => busSide(k, 0, 0)); });
// ── HELPING ──
export const pot = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { [-1, 1].forEach((d) => k.tube([[d * 84, -78], [d * 114, -76], [d * 112, -54], [d * 84, -52]], [6, 6, 6, 6], C.dark, 1.4)); slab(k, [[-92, -110], [92, -110], [84, -2], [-84, -2]], C.tomato, 2.2); shape(k, ell(0, -110, 92, 18), C.red, 2); k.S(ell(0, -108, 78, 12), C.mustard); k.S(ell(-26, -110, 14, 5), C.tomato); k.S(ell(22, -106, 12, 4), C.leaf); });
export const broom = (k: Kit, foot: P, top: P) => { const dx = top[0] - foot[0], dy = top[1] - foot[1], l = Math.hypot(dx, dy), u: P = [dx / l, dy / l], n: P = [-u[1], u[0]], at2 = (a: number, b: number): P => [foot[0] + u[0] * a + n[0] * b, foot[1] + u[1] * a + n[1] * b]; k.tube([at2(66, 0), top], [6, 6], C.floorD, 1.6); slab(k, [at2(0, -46), at2(0, 46), at2(74, 20), at2(74, -20)], C.mustard, 2); k.L([at2(56, -26), at2(56, 26)], 5, C.tomato); [-28, -10, 8, 26].forEach((b) => k.L([at2(4, b), at2(48, b * 0.5)], 1.4)); };
// The kitchen sink: a front with a bowl of foam, a tap and washed plates. 420 wide, its top 300 above the floor.
export const sink = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { slab(k, rect(-210, -300, 420, 300), mix(C.jumper, C.white, 0.35), 2.2); k.L([[0, -180], [0, -10]], 1.8); [-16, 16].forEach((a) => k.S(ell(a, -110, 6, 12), C.mustard)); slab(k, [[-150, -300], [110, -300], [90, -196], [-130, -196]], "#fffaf0"); foam(k, [[-120, -306, 26], [-78, -318, 30], [-30, -310, 28], [18, -320, 30], [66, -308, 26]]); slab(k, rect(-226, -300, 452, 14), C.shade, 1.8); [142, 162, 182].forEach((a) => shape(k, ell(a, -340, 9, 42), "#fffaf0", 1.7)); });
// ── BAKING ──
export const sugar = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { const cube = (a: number, b: number) => { slab(k, rect(a, b - 40, 42, 40), "#fffaf0", 1.7); slab(k, [[a, b - 40], [a + 14, b - 54], [a + 56, b - 54], [a + 42, b - 40]], "#ffffff", 1.6); slab(k, [[a + 42, b - 40], [a + 56, b - 54], [a + 56, b - 14], [a + 42, b]], C.shade, 1.6); }; cube(-60, -112); cube(4, -112); cube(-30, -150); shape(k, sm([[-106, -122], [106, -122], [92, -50], [46, -8], [-46, -8], [-92, -50]]), C.jumper, 2.2); k.S(rect(-96, -96, 192, 12), "#fffaf0"); cube(112, 0); });
export const salt = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { const r = 2.2, T = (a: P[]): P[] => a.map(([p, q]) => [p * Math.cos(r) - q * Math.sin(r), -150 + p * Math.sin(r) + q * Math.cos(r)]); slab(k, T([[-44, -40], [44, -40], [56, 90], [-56, 90]]), mix(C.tile, C.white, 0.6), 2.2); k.S(T([[-46, 6], [46, 6], [52, 84], [-52, 84]]), "#ffffff"); shape(k, T(sm([[-48, -36], [-40, -82], [0, -98], [40, -82], [48, -36]], false)), C.grey, 2.2); [[-14, -84], [10, -86], [0, -70], [22, -72], [-26, -68]].forEach(([a, b]) => { const q = T([[a, b]])[0]; k.S(ell(q[0], q[1], 4, 4), C.dark); }); [[74, -92], [90, -84], [80, -72], [102, -70], [92, -58], [112, -52], [76, -50], [98, -42], [84, -34], [116, -34], [104, -100], [66, -66]].forEach(([a, b]) => k.S(rect(a, b, 7, 7), "#ffffff")); k.S(sm([[40, 0], [70, -14], [100, -24], [132, -14], [160, 0]]), "#ffffff"); k.L(sm([[40, 0], [70, -14], [100, -24], [132, -14], [160, 0]], false), 1.7); });
export const bigCake = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, sm([[-150, -16], [150, -16], [110, 4], [-110, 4]]), C.white); const tier = (b: number, w: number, h: number) => { slab(k, rect(-w, b - h, w * 2, h), mix(C.floorD, C.white, 0.35)); k.S(rect(-w, b - h * 0.5, w * 2, 9), C.red); const d: P[] = [[-w - 4, b - h - 10], [w + 4, b - h - 10]]; for (let i = 6; i >= 0; i--) d.push([-w - 4 + ((w * 2 + 8) * i) / 6, b - h + (i % 2 ? 30 : 12)]); shape(k, sm(d), C.pink, 1.9); }; tier(-14, 112, 80); tier(-104, 72, 62); [-44, 0, 44].forEach((a) => { k.S(ell(a, -182, 11, 11), C.red); k.L([[a, -190], [a + 8, -206]], 2); }); });
export const wideBowl = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, sm([[-120, -120], [120, -120], [104, -54], [50, -6], [-50, -6], [-104, -54]]), "#fffaf0", 2.4); shape(k, ell(0, -120, 120, 26), C.shade, 2.2); k.S([[-113, -92], [0, -76], [113, -92], [106, -64], [0, -48], [-106, -64]], C.jumper); });
export const tv = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { [-1, 1].forEach((d) => k.tube([[d * 60, -14], [d * 84, 0]], [7, 7], C.dark, 1.5)); slab(k, rect(-160, -206, 320, 194), C.dark, 2.4); const g = rect(-144, -190, 288, 162); k.S(g, "#a9d3dc"); k.clip(g, () => { k.S(ell(-90, -20, 130, 60), GRASS); k.S(ell(90, -14, 150, 60), GRASS_D); k.S(ell(98, -158, 20, 20), C.mustard); k.place(-20, -36, 0.82, () => duck(k, 0, -28)); }); });
// ── WEATHER ──
export const cloud = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => shape(k, sm([[-120, 20], [-130, -14], [-96, -44], [-62, -40], [-36, -78], [20, -84], [54, -50], [92, -54], [124, -20], [114, 20], [60, 28], [-60, 28]]), mix(C.grey, C.white, 0.5), 2.4));
export const snowman = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { shape(k, ell(0, -70, 88, 76), "#ffffff", 2.4); shape(k, ell(0, -186, 62, 56), "#ffffff", 2.4); [-90, -56, -186 + 26].forEach((b, i) => i < 2 && k.S(ell(0, b, 6, 6), C.dark)); k.L([[-80, -100], [-134, -140]], 6, C.hairA); k.L([[80, -100], [134, -140]], 6, C.hairA); k.S(ell(-20, -200, 6, 7), C.dark); k.S(ell(20, -200, 6, 7), C.dark); shape(k, [[-4, -190], [46, -180], [-2, -174]], C.tomato, 1.5); k.L(sm([[-20, -162], [0, -154], [20, -162]], false), 3.4); slab(k, rect(-54, -240, 108, 12), C.dark); slab(k, rect(-36, -300, 72, 62), C.dark); k.S(rect(-36, -254, 72, 12), C.tomato); });
export const openUmbrella = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { k.L(sm([[0, -210], [0, -20], [14, 0], [32, -14]], false), 8, C.hairA); const c = sm([[-140, -120], [-118, -186], [-60, -230], [0, -244], [60, -230], [118, -186], [140, -120]], false); shape(k, [...c, [94, -134], [47, -118], [0, -134], [-47, -118], [-94, -134]], C.tomato, 2.2); k.S([[-47, -118], [-34, -190], [0, -244], [34, -190], [47, -118], [0, -134]], "#fffaf0"); k.L(sm([[-47, -118], [-34, -190], [0, -242]], false), 1.8); k.L(sm([[47, -118], [34, -190], [0, -242]], false), 1.8); k.L([[0, -244], [0, -262]], 5); });
// ── PEOPLE'S THINGS ──
// A baby in a nappy, sitting. (x, y): the floor; 230 tall.
export const babySitting = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { ([-1, 1] as const).forEach((d) => { k.tube([[d * 34, -30], [d * 72, -22], [d * 96, -18]], [20, 17, 14], C.skin, 1.8); shape(k, ell(d * 106, -24, 13, 18), C.skin, 1.7); k.tube([[d * 44, -100], [d * 74, -76], [d * 66, -46]], [14, 13, 11], C.skin, 1.8); }); shape(k, sm([[-44, -116], [44, -116], [58, -50], [50, -8], [-50, -8], [-58, -50]]), C.skin, 2); shape(k, sm([[-60, -54], [60, -54], [52, -6], [18, 0], [-18, 0], [-52, -6]]), "#fffaf0", 2);
  [-1, 1].forEach((d) => shape(k, ell(d * 70, -168, 12, 14), C.skin, 1.6)); shape(k, sm([[-70, -166], [-58, -218], [0, -238], [58, -218], [70, -166], [50, -122], [0, -108], [-50, -122]]), C.skin, 2.1); k.L(sm([[-6, -236], [-12, -254], [6, -258], [10, -244]], false), 3.4, C.hairC); [-1, 1].forEach((d) => { k.S(ell(d * 24, -172, 6, 7.5), C.dark); k.S(ell(d * 42, -150, 13, 9), C.blush); }); shape(k, ell(0, -140, 17, 13), C.mustard, 1.6); shape(k, ell(0, -140, 7, 6), C.tomato, 1.3); });
export const thermometer = (k: Kit, a: P, b: P) => { k.tube([a, b], [6, 6], "#fffaf0", 1.6); k.L([a, [a[0] + (b[0] - a[0]) * 0.6, a[1] + (b[1] - a[1]) * 0.6]], 3, C.tomato); };
// A red heart. (x, y): its middle.
export const heart = (k: Kit, x: number, y: number, s = 1) => own(k, x, y, s, () => shape(k, sm([[0, -14], [16, -34], [38, -26], [36, 0], [0, 34], [-36, 0], [-38, -26], [-16, -34]]), C.tomato, 1.8));
// A big red mug from the side, handle on the right.
export const mugNear = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { const h = sm([[66, -148], [118, -146], [132, -100], [116, -56], [64, -48]], false); k.L(h, 26, C.tomato); shape(k, sm([[-80, -180], [80, -180], [76, -90], [68, -12], [40, 0], [-40, 0], [-68, -12], [-76, -90]]), C.tomato, 2.4); shape(k, ell(0, -180, 80, 16), C.red, 2.2); [-34, 34].forEach((a) => k.S(ell(a, -92, 12, 12), C.white)); k.S(ell(0, -92, 12, 12), C.mustard); });
// One big ear, seen from the side of the head, with hair above and a bit of cheek. (x, y): its middle.
export const earNear = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { k.S(sm([[-160, -100], [-60, -130], [10, -90], [16, 0], [0, 90], [-50, 150], [-160, 170]]), C.skin); k.S(sm([[-160, -150], [-40, -160], [30, -110], [26, -40], [6, -64], [-20, -60], [-36, -20], [-60, -70], [-160, -80]]), C.hairC); const e = sm([[-14, -48], [14, -92], [62, -96], [88, -52], [76, 6], [50, 38], [34, 78], [4, 84], [-10, 50]]); shape(k, e, C.skin, 2.6); k.S(sm([[12, -36], [28, -68], [56, -68], [66, -38], [50, 2], [28, 22], [18, 0]]), mix(C.skin, C.hairA, 0.22)); k.L(sm([[6, -30], [22, -72], [56, -76], [72, -42], [58, 4], [38, 28]], false), 2.2); k.L(sm([[24, 26], [16, 6], [30, -8], [40, -28], [30, -42]], false), 2.2); });
// An ear of wheat, for a flour bag. (x, y): its middle.
export const wheat = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { k.L([[0, 60], [0, -40]], 4, C.floorD); for (let i = 0; i < 4; i++) [-1, 1].forEach((d) => k.S(ell(d * 14, 8 - i * 20, 6, 14, d * 0.6), C.mustard)); k.S(ell(0, -66, 6, 14), C.mustard); });
// A heap of flour with a wooden scoop in it.
export const flourHeap = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { k.tube([[20, -60], [70, -110]], [7, 7], C.floorD, 1.6); shape(k, sm([[-96, 0], [-60, -34], [-20, -72], [16, -76], [54, -40], [96, 0]]), "#ffffff", 1.8); });
// A patchwork blanket held out flat, fringed. (x, y): its middle.
export const quilt = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { const cols = [C.mustard, C.tomato, C.teal, C.pink, C.jumper, C.mustard, C.tomato, C.leaf, C.pink, C.mustard, C.jumper, C.tomato]; for (let i = 0; i < 18; i++) k.L([[-114 + i * 13.4, 84], [-115 + i * 13.4, 104]], 3, C.floorD); cols.forEach((c, i) => k.S(rect(-120 + (i % 4) * 60, -96 + Math.floor(i / 4) * 60, 60, 60), c)); [-60, 0, 60].forEach((a) => k.L([[a, -96], [a, 84]], 2, C.white)); [-36, 24].forEach((b) => k.L([[-120, b], [120, b]], 2, C.white)); k.L(sm([[-120, -96], [0, -92], [120, -96], [122, 0], [120, 84], [0, 88], [-120, 84], [-122, 0], [-120, -96]], false), 2.4); });
// A handbag hanging from a hand. (x, y): the top of its strap.
export const handbag = (...[k, x, y, s = 1]: At) => own(k, x, y, s, () => { k.L(sm([[-26, 40], [-14, 4], [0, -4], [14, 4], [26, 40]], false), 6, C.hairA); shape(k, sm([[-40, 38], [40, 38], [50, 100], [-50, 100]]), C.tomato); k.S(ell(0, 54, 7, 7), C.mustard); });
