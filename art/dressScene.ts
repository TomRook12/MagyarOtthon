// DRESS · "Getting dressed" (final/getting-ready.mjs, art "dress"). Characters come from cast.ts.
// The child stands in pyjamas in every frame but the last, where they wear the kit's TEE outfit.
import { ell, film, limb, mix, PAL as C, PYJAMAS, rect, sm, TEE, type Arm, type Kit } from "./cast";

export const dressScene = film("Getting dressed", ["refuse", "search", "cat", "dressed", "happy"], (k: Kit, st) => {
  const { S, L, clip } = k;
  const CX = 400, CY = 520;        // child, standing: centre of the face
  const MX = 620, MY = 300;        // parent, standing: centre of the face
  const DAY = { ...TEE, longLegs: true }; // the clothes from the stool
  const kid = st === "happy" ? DAY : PYJAMAS;
  const hasTee = st !== "happy";                                  // folded T-shirt on the stool
  const hasShorts = st === "refuse" || st === "search" || st === "cat"; // trousers on the stool

  // ── the room ───────────────────────────────────────────────────────────
  k.wall();
  k.window(60, 40, "day");
  k.floor(740);
  k.rug(520, 862, 500, 170, C.tomato);

  // ── low wooden stool, left; its legs stand on the floor at the front ──
  k.shadow(160, 892, 230, C.floorD);
  S(rect(78, 724, 18, 166), C.hairA); S(rect(224, 724, 18, 166), C.hairA); // legs to y 890
  S(rect(96, 796, 136, 12), C.hairA);                                        // stretcher
  S(rect(60, 700, 200, 24), C.hairA); L([[60, 700], [260, 700]], 2); L([[60, 724], [260, 724]], 1.6); // seat top y 700

  // folded red-and-cream T-shirt, with its neck showing and two short sleeves
  if (hasTee) {
    const body = [[100, 608], [160, 600], [220, 608], [224, 700], [96, 700]];
    const sl = [[100, 612], [72, 626], [58, 664], [86, 676], [104, 650]], sr = [[220, 612], [248, 626], [262, 664], [234, 676], [216, 650]];
    S(sl, C.white); S(sr, C.white);
    clip(sl, () => [632, 648].forEach((y) => S(rect(40, y, 60, 9), C.tomato)));
    clip(sr, () => [632, 648].forEach((y) => S(rect(220, y, 60, 9), C.tomato)));
    L(sl, 1.6); L(sr, 1.6);
    S(body, C.white);
    clip(body, () => [622, 644, 666, 688].forEach((y) => S(rect(90, y, 140, 9), C.tomato)));
    S(ell(160, 604, 24, 9, 0, 18), mix(C.white, C.shade, 0.6)); L(ell(160, 604, 24, 9, 0, 18).slice(0, 10), 1.7); // neck
    L([[96, 700], [100, 608], [160, 600], [220, 608], [224, 700]], 1.9);
  }

  // trousers laid over the front of the T-shirt: dark teal, clear waistband, two legs
  if (hasShorts) {
    S(rect(106, 628, 108, 20), mix(C.teal, C.tile, 0.35));                 // waistband
    S([[106, 646], [158, 646], [154, 790], [110, 790]], C.teal);           // left leg
    S([[162, 646], [214, 646], [210, 790], [166, 790]], C.teal);           // right leg
    L([[106, 628], [214, 628]], 2); L([[106, 648], [214, 648]], 1.6); L([[160, 650], [160, 780]], 1.4);
    L([[110, 790], [154, 790]], 1.6); L([[166, 790], [210, 790]], 1.6);
  }

  // ── low bed, right: thin mattress, a visible gap under the frame ──────
  k.shadow(895, 902, 340, C.floorD);
  S(rect(1020, 520, 50, 380), C.hairA); L([[1020, 520], [1020, 900]], 1.6);   // headboard, to y 900
  S(rect(728, 712, 18, 188), C.hairA); S(rect(1000, 712, 18, 188), C.hairA); // legs to y 900
  S(rect(716, 712, 310, 16), C.hairA);                                        // frame
  S(rect(720, 690, 300, 24), C.white);                                        // mattress, top y 690
  const blanket: P2[] = [[736, 688], [1004, 688], [1006, 744], [980, 758], [952, 746], [924, 760], [896, 748], [868, 762], [840, 748], [812, 760], [784, 746], [756, 758], [736, 744]];
  S(blanket, C.jumper); clip(blanket, () => S(rect(730, 688, 290, 16), C.shade));                 // cream top band
  L([[736, 744], [756, 758], [784, 746], [812, 760], [840, 748], [868, 762], [896, 748], [924, 760], [952, 746], [980, 758], [1006, 744]], 1.6);
  S(sm([[926, 680], [946, 656], [986, 650], [1012, 662], [1014, 688], [990, 700], [946, 702], [928, 694]]), C.white); // pillow
  L([[930, 688], [946, 660], [986, 654], [1012, 666]], 1.4);

  // ── the parent, standing behind the cat ─────────────────────────────────
  const parentO = (o: { look: 1 | -1; mood: "smile" | "happy" | "unsure"; left: Arm; right: Arm }) => k.parent({ x: MX, y: MY, legs: "stand", ...o });
  if (st === "refuse") parentO({ look: 1, mood: "unsure", left: { to: [MX - 100, 548], hand: "grip", elbow: "out" }, right: { to: [MX + 104, 548], hand: "grip", elbow: "out" } });
  if (st === "search") parentO({ look: -1, mood: "unsure", left: { to: [MX - 96, 620], hand: "rest", elbow: "down" }, right: { to: [MX + 210, 660], hand: "open", elbow: "down" } });
  if (st === "cat") parentO({ look: 1, mood: "happy", left: { to: [MX - 100, 600], hand: "rest", elbow: "down" }, right: { to: [MX + 104, 548], hand: "grip", elbow: "out" } });
  if (st === "dressed") parentO({ look: 1, mood: "smile", left: { to: [MX - 76, 622], hand: "rest", elbow: "down" }, right: { to: [MX + 168, 384], hand: "open", elbow: "down" } });
  if (st === "happy") parentO({ look: 1, mood: "happy", left: { to: [MX - 160, 380], hand: "open" }, right: { to: [MX + 160, 380], hand: "open" } });

  // ── the cat: plump, grey, curled on the rug; tail round the front ────────
  const fur = mix(C.dark, C.white, 0.55), dk = mix(fur, C.dark, 0.3);
  const cat = (sock: boolean) => {
    const bx = 560, by = 866, hx = 646, hy = 806;
    const body = ell(bx, by, 116, 50, 0, 30), head = ell(hx, hy, 50, 40, 0, 30);
    S(body, fur); clip(body, () => S(ell(bx, by + 60, 140, 28, 0, 30), dk)); L(body.slice(14, 30), 1.8);
    const tail = limb([[650, 902], [586, 914], [512, 908], [462, 884], [440, 846]] as P2[], [12, 13, 13, 12, 9]); S(tail, mix(fur, dk, 0.45)); k.Q([...tail, tail[0]], 1.5, 0.7, 4); // curled round the front
    S(head, fur); clip(head, () => S(ell(hx, hy + 46, 74, 18, 0, 26), dk)); L(head.slice(16, 30), 1.8);
    if (sock) { // a whole striped sock, pulled down over the head: cuff on the cat, foot flopping to the right
      const o: P2[] = sm([[606, 778], [602, 700], [606, 634], [640, 598], [710, 598], [772, 606], [800, 640], [776, 676], [716, 678], [692, 700], [692, 778]]);
      S(o, C.white); clip(o, () => { [690, 722].forEach((y) => S(rect(590, y, 116, 15), C.tomato)); S(sm([[590, 580], [664, 580], [640, 640], [590, 668]]), C.tomato); S(rect(698, 580, 15, 110), C.tomato); S(rect(730, 580, 15, 110), C.tomato); S(rect(762, 580, 60, 110), C.tomato); });
      L([...o, o[0]], 1.9);
      const cuff = limb([[598, 780], [622, 766], [648, 762], [676, 766], [698, 780]], [12, 12, 12, 12, 12]); S(cuff, C.tomato); L([...cuff, cuff[0]], 1.6);
    }
    // ears last, so they poke out through the cuff when the cat wears the sock
    S([[604, 790], [598, 744], [632, 774]], fur); S([[686, 790], [694, 744], [658, 774]], fur);
    S([[610, 778], [606, 756], [624, 772]], dk); S([[680, 778], [688, 756], [668, 772]], dk);
    L([[604, 790], [598, 744], [632, 774]], 1.6); L([[686, 790], [694, 744], [658, 774]], 1.6);
    L(sm([[626, 806], [634, 812], [642, 806]], false), 2.6); L(sm([[648, 806], [656, 812], [664, 806]], false), 2.6); // closed eyes
    S(ell(hx, 824, 6, 4.4, 0, 12), C.blush); L([[hx, 828], [hx, 834]], 1.4); L(sm([[636, 836], [646, 840], [656, 836]], false), 1.4);
    L([[614, 824], [574, 818]], 1.2); L([[614, 832], [576, 838]], 1.2); L([[678, 824], [718, 818]], 1.2); L([[678, 832], [716, 838]], 1.2); // whiskers
  };
  cat(st === "cat");

  // ── the child, standing, in front of the cat ─────────────────────────────
  if (st === "refuse") {
    k.child({ x: CX, y: CY, mood: "cross", outfit: kid });
    k.foldedArms({ x: CX, y: CY, mood: "cross", outfit: kid });
    k.childHead(CX, CY, "cross");
    L([[CX + 96, CY - 86], [CX + 114, CY - 102]], 3); L([[CX + 104, CY - 62], [CX + 128, CY - 64]], 3);
  }
  if (st === "search") k.child({ x: CX, y: CY, mood: "smile", outfit: kid, left: { to: [CX - 114, CY + 200], hand: "open", elbow: "down" }, right: { to: [CX + 114, CY + 200], hand: "open", elbow: "down" } }); // shrug: palms open, arms out at waist height
  if (st === "cat") k.child({ x: CX, y: CY, mood: "happy", outfit: kid, left: { to: [CX - 74, CY + 236], hand: "rest", elbow: "down" }, right: { to: [CX + 150, CY + 200], hand: "point", elbow: "down" } });
  if (st === "dressed") {
    k.child({ x: CX, y: CY, mood: "smile", outfit: kid, left: { to: [CX - 126, CY + 52], hand: "fist", elbow: "down" }, right: { to: [CX + 74, CY + 236], hand: "rest", elbow: "down" } });
    // the trousers, held out to the side so that nobody takes them for worn: they hang from the raised fist
    const tx = CX - 128, top = CY + 34, sc = mix(C.teal, C.tile, 0.35);
    const T = (pts: P2[]) => pts.map(([x, y]) => [tx + x + (y * -0.06), top + y] as P2);
    S(T([[0, 20], [-58, 20], [-60, 176], [-12, 180], [0, 60]]), C.teal); S(T([[0, 20], [58, 20], [64, 180], [16, 184], [0, 60]]), C.teal);
    S(T([[-58, 0], [58, 0], [58, 22], [-58, 22]]), sc);
    k.box(T([[-58, 0], [58, 0], [58, 22], [-58, 22]]));
    k.box(T([[-58, 22], [-60, 176], [-12, 180], [0, 60], [16, 184], [64, 180], [58, 22]]), 1.8, false);
    k.childArm({ x: CX, y: CY, outfit: kid } as any, -1, { to: [CX - 126, CY + 52], hand: "fist", elbow: "down" });
  }
  if (st === "happy") k.child({ x: CX, y: CY, mood: "happy", outfit: DAY, left: { to: [CX - 92, CY - 10], hand: "open" }, right: { to: [CX + 92, CY - 10], hand: "open" } });
});

type P2 = [number, number];
