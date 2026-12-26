// DOOR · "Out of the door" (school-run). Characters come from cast.ts.
import { type Arm, type ChildMood, COAT, ell, film, mix, type ParentMood, PAL as C, rect, sm, TEE, W, type Kit } from "./cast";
import type { P } from "./core";

export const doorScene = film("Out of the door", ["refuse", "shoes", "coat", "bag", "door"], (k: Kit, st) => {
  const { S, L, box } = k;
  const outdoors = st === "door";
  const hookCoat = st === "refuse" || st === "shoes"; // the coat is still on its hook
  const floorShoes = st === "refuse"; // the shoes are still on the floor
  const floorBag = st === "refuse" || st === "shoes" || st === "coat"; // the rucksack is still on the floor
  const coatOn = st === "coat" || st === "bag" || st === "door";
  const bagOn = st === "bag" || st === "door"; // on the child's back
  const kx = st === "door" ? 880 : 340; // the child walks to the door at the end
  const px = st === "door" ? 470 : 640; // the parent moves left for the last picture
  const cm = { x: kx, y: 520 };
  const SOCK = mix(C.night, C.white, 0.5); // sky-blue socks
  const outfit = coatOn ? { ...COAT, shoes: C.red } : { ...TEE, shoes: st === "refuse" ? SOCK : C.red };
  const COLLAR = mix(C.mustard, C.dark, 0.25);

  // ── the hallway ──
  k.wall();
  S(rect(-10, 712, W + 20, 30), C.shade);
  k.floor(740);

  // ── the front door, right ──
  S(rect(762, 84, 276, 660), C.white); // frame
  if (outdoors) {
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

  // ── the plain wall clock, no numbers, clear of the speech zone ──
  S(ell(430, 160, 52, 52), C.hairA); S(ell(430, 160, 45, 45), C.white); L(ell(430, 160, 52, 52, 0, 26), 2);
  L([[430, 160], [430, 130]], 3); L([[430, 160], [454, 172]], 2.4); S(ell(430, 160, 5, 5), C.dark);

  // ── the hook and the coat ──
  S(ell(175, 186, 9, 9), C.dark); L([[175, 195], [175, 214]], 3);
  if (hookCoat) {
    // one solid silhouette: shoulders, two hanging sleeves, a full body between them
    const coat: P[] = [[118, 232], [158, 216], [192, 216], [232, 232], [262, 292], [258, 400], [236, 428], [214, 408], [214, 330], [212, 430], [138, 430], [136, 330], [136, 408], [114, 428], [92, 400], [88, 292]];
    S(coat, C.mustard); L(coat.concat([coat[0]]), 2.2);
    S([[150, 220], [175, 246], [200, 220], [196, 232], [175, 254], [154, 232]], COLLAR); L([[150, 220], [175, 246], [200, 220]], 1.8);
    L([[175, 254], [175, 420]], 2);
    S(ell(175, 300, 4.5, 4.5), C.dark); S(ell(175, 350, 4.5, 4.5), C.dark);
  }

  // ── the red shoes and the rucksack on the floor ──
  const shoe = (ox: number, oy: number, sc: number) => {
    const p = (a: number, b: number): P => [ox + a * sc, oy + b * sc];
    const up: P[] = [p(6, 0), p(40, 0), p(46, 60), p(84, 80), p(108, 92), p(112, 108), p(102, 120), p(6, 120)];
    S(sm(up), C.red);
    S([p(6, 100), p(112, 104), p(112, 110), p(102, 120), p(6, 120)], C.white);
    L(up.concat([up[0]]), 2); L([p(6, 100), p(112, 104)], 1.8);
    L([p(46, 40), p(60, 50)], 2); L([p(54, 30), p(68, 40)], 2);
  };
  const bag = (x0: number, y0: number, w: number, h: number) => {
    const p = (a: number, b: number): P => [x0 + (a / 130) * w, y0 + (b / 120) * h];
    const body = sm([p(12, 0), p(118, 0), p(130, 14), p(130, 108), p(118, 120), p(12, 120), p(0, 108), p(0, 14)]);
    S(body, C.jumper);
    S(sm([p(20, 58), p(110, 58), p(116, 80), p(110, 100), p(20, 100), p(14, 80)]), mix(C.jumper, C.dark, 0.25)); // front pocket
    S(sm([p(24, 44), p(36, 44), p(36, 54), p(24, 54)]), C.mustard); S(sm([p(94, 44), p(106, 44), p(106, 54), p(94, 54)]), C.mustard); // two buckles
    L(body.concat([body[0]]), 2.2); L([p(20, 58), p(110, 58)], 1.6);
    L([p(50, 2), p(54, -12), p(76, -12), p(80, 2)], 3); // loop
  };
  if (floorShoes) { shoe(30, 766, 0.95); shoe(96, 766, 0.95); }
  if (floorBag) bag(420, 760, 130, 120);

  // ── the parent, by the door ──
  const dad: Record<string, { mood: ParentMood; left: Arm; right: Arm }> = {
    refuse: { mood: "unsure", left: { to: [562, 560], hand: "rest" }, right: { to: [735, 560], hand: "rest" } },
    shoes: { mood: "smile", left: { to: [395, 380], hand: "point", elbow: "down" }, right: { to: [735, 560], hand: "rest" } },
    coat: { mood: "unsure", left: { to: [520, 600], hand: "point", elbow: "down" }, right: { to: [735, 560], hand: "rest" } },
    bag: { mood: "happy", left: { to: [562, 560], hand: "rest" }, right: { to: [830, 330], hand: "open", elbow: "down" } },
    door: { mood: "surprised", left: { to: [340, 300], hand: "open", elbow: "up" }, right: { to: [560, 560], hand: "rest" } },
  };
  k.parent({ x: px, y: 300, look: -1, legs: "stand", ...dad[st] });

  // ── the child, always standing on the floor ──
  if (bagOn) bag(kx - 88, 596, 176, 140); // on the back, behind the child
  k.shadow(kx + 12, 904, 200, C.teal);
  const mood: Record<string, ChildMood> = { refuse: "cross", shoes: "cross", coat: "cross", bag: "happy", door: "happy" };
  const hang = { left: { to: [kx - 68, 722], hand: "rest" as const }, right: { to: [kx + 68, 722], hand: "rest" as const } };
  if (st === "refuse") {
    k.child({ ...cm, mood: "cross", legs: "stand", outfit });
    k.foldedArms({ ...cm, mood: "cross", legs: "stand", outfit });
    k.childHead(kx, 520, "cross");
    L([[kx + 92, 462], [kx + 112, 448]], 3); L([[kx + 98, 484], [kx + 122, 482]], 3); L([[kx + 80, 444], [kx + 88, 424]], 3);
  } else if (st === "coat") {
    k.child({ ...cm, mood: "cross", legs: "stand", outfit });
    k.foldedArms({ ...cm, mood: "cross", legs: "stand", outfit });
    k.childHead(kx, 520, "cross");
  } else if (st === "shoes") {
    k.child({ ...cm, mood: "cross", legs: "stand", outfit, ...hang });
  } else if (st === "bag") {
    k.child({ ...cm, mood: mood[st], legs: "stand", outfit, ...hang });
  } else {
    k.child({ x: kx, y: 520, mood: "happy", legs: "stand", outfit, left: { to: [kx - 58, 722], hand: "rest" }, right: { to: [kx + 105, 530], hand: "open" } });
  }
  // coat collar and two dark buttons, to match the coat on the hook
  if (coatOn) {
    const x = kx;
    S([[x - 30, 586], [x - 8, 598], [x, 612], [x + 8, 598], [x + 30, 586], [x + 22, 604], [x, 624], [x - 22, 604]], COLLAR);
    L([[x - 30, 586], [x, 612], [x + 30, 586]], 1.8);
    S(ell(x, 652, 6, 6), C.dark); S(ell(x, 694, 6, 6), C.dark);
  }
  // rucksack straps over both shoulders, down the front of the coat
  if (bagOn) {
    const x = kx;
    S([[x - 46, 598], [x - 30, 598], [x - 28, 760], [x - 44, 760]], C.jumper);
    S([[x + 30, 598], [x + 46, 598], [x + 44, 760], [x + 28, 760]], C.jumper);
    L([[x - 46, 598], [x - 44, 760]], 1.4); L([[x + 46, 598], [x + 44, 760]], 1.4);
  }
});
