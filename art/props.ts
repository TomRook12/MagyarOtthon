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

// A low wooden stool, 200 wide, seat 190 above the floor. x: its middle. y: the floor.
export const stool = (k: Kit, x = 160, y = 890, s = 1) => at(k, 160, 890, x, y, s, () => {
  const { S, L } = k;
  S(rect(78, 724, 18, 166), C.hairA); S(rect(224, 724, 18, 166), C.hairA); // legs to y 890
  S(rect(96, 796, 136, 12), C.hairA);                                        // stretcher
  S(rect(60, 700, 200, 24), C.hairA); L([[60, 700], [260, 700]], 2); L([[60, 724], [260, 724]], 1.6); // seat top y 700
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

// A foot in a big striped sock, sticking out from under something. (x, y): the top of the ankle.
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
export const spoon = (k: Kit, B: P, T: P, rx: number, ry: number) => {
    const { S, L } = k;
    const dx = T[0] - B[0], dy = T[1] - B[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux, rot = Math.atan2(uy, ux);
    const h0: P = [B[0] + ux * rx * 0.7, B[1] + uy * rx * 0.7];
    S(sm([[h0[0] + nx * 4, h0[1] + ny * 4], [T[0] + nx * 6, T[1] + ny * 6], [T[0] - nx * 6, T[1] - ny * 6], [h0[0] - nx * 4, h0[1] - ny * 4]]), SPOON);
    S(ell(B[0], B[1], rx, ry, rot, 22), SPOON); L(ell(B[0], B[1], rx, ry, rot, 22), 1.5);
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
export const TREE = mix(C.leaf, C.teal, 0.2), TREE_L = mix(C.leaf, C.white, 0.35), WOOD = mix(C.hairA, C.floorD, 0.4), SEAT = mix(C.floorD, C.mustard, 0.3);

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
  S(rect(846, 834, 16, 70), WOOD); S(rect(990, 834, 16, 70), WOOD); // legs
  S(rect(836, 748, 14, 66), WOOD); S(rect(1000, 748, 14, 66), WOOD); // back uprights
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
  [-1, 1].forEach((s) => { S(limb([[PX + s * 118, PY], [PX + s * 172, 884]], [8, 6]), WOOD); L([[PX + s * 118, PY], [PX + s * 172, 884]], 1.6); });
  S(rect(PX - 140, PY - 15, 280, 30), WOOD); L([[PX - 140, PY - 15], [PX + 140, PY - 15]], 1.8);
  [-1, 1].forEach((s) => { const top = PX + (s < 0 ? w.tl : w.tr), bot = w.sx + s * w.hw; L([[top, PY], [bot, w.sy]], 1.6); L([[top + 7, PY], [bot + 7, w.sy]], 1.6); });
  if (seat) { S(rect(w.sx - w.hw, w.sy - 10, 2 * w.hw, 22), SEAT); L([[w.sx - w.hw, w.sy - 10], [w.sx + w.hw, w.sy - 10]], 1.8); }
};


// ── SIGNS ──

// The three short lines by a cross child's head. (x, y): the child's face.
export const crossMarks = (k: Kit, x: number, y: number) => { const { L } = k; L([[x + 92, y - 58], [x + 112, y - 72]], 3); L([[x + 98, y - 36], [x + 122, y - 38]], 3); L([[x + 80, y - 76], [x + 88, y - 96]], 3); };
