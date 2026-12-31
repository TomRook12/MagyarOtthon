// WORD PICTURES · one thing alone for each word in src/shared/word-pictures.mjs, in the same order. People come from cast.ts, things from props.ts.
// The picture is the square in the middle: x 40 to 1040, y 0 to 1000. It is shown as small as 84 pixels, so one thing, large, and nothing that needs explaining.
import { COAT, ell, film, mix, PAL as C, people, PYJAMAS, rect, TEE, W, H, type Kit } from "./cast";
import * as p from "./props";

const KID = { ...TEE, shoes: C.tomato }, COOL = mix(C.board, C.tile, 0.42), WARM = mix(C.board, C.pink, 0.35), hid = (what: string) => ({ hiddenBy: what });
// Things to count: always the same duck, in rows.
const ROWS: Record<string, number[]> = { egy: [1], ketto: [2], harom: [1, 2], negy: [2, 2], ot: [2, 1, 2], hat: [3, 3], het: [2, 3, 2], nyolc: [3, 2, 3], kilenc: [3, 3, 3], tiz: [3, 4, 3] };

export const wordPics = film("Word pictures", ["alma", "tej", "sajt", "kenyer", "anya-2", "apa", "egy", "ketto", "harom", "negy", "ot", "kutya-2", "konyv", "auto", "banan", "keksz", "nagy", "kicsi", "piros", "kek", "sarga", "ehes", "szomjas", "almos", "hideg", "rajzolok", "ulok", "sirok", "iszom", "alszom", "jatszom", "olvasok", "reggel", "este", "hat", "het", "nyolc", "kilenc", "tiz", "ora", "sapka", "kulcs", "telefon", "gyerek", "iskola", "csoki", "asztal", "szek", "konyha", "szoba", "doboz"], (k: Kit, w) => {
  const who = people(k), paper = (col: string = C.board) => k.wall(col), floor = (y = 820) => k.floor(y);
  // Draws at `s` times the size, with the point (cx, cy) in the middle of the picture.
  const big = (s: number, cx: number, cy: number, draw: () => void) => k.place(540 - cx * s, 500 - cy * s, s, draw);
  const at = (x: number, y: number, s: number, draw: () => void) => k.place(x, y, s, draw);
  const ground = (x: number, y: number, wide: number) => k.shadow(x, y, wide, C.board);
  const down = (x: number) => ({ left: { to: [x - 74, 722] as [number, number] }, right: { to: [x + 74, 722] as [number, number] } });

  if (ROWS[w]) {
    paper(COOL); const rows = ROWS[w], most = Math.max(...rows), s = [0, 3.6, 2.5, 1.9, 1.5][Math.max(most, rows.length)], gapX = 940 / Math.max(most, 2) * (most < 3 ? 0.92 : 1), gapY = Math.min(300, 150 * s);
    rows.forEach((n, r) => { for (let i = 0; i < n; i++) at(536 + (i - (n - 1) / 2) * gapX, 520 + (r - (rows.length - 1) / 2) * gapY, s, () => p.duck(k, 0, 18)); });
    return;
  }
  switch (w) {
    // food and drink
    case "alma": paper(); ground(540, 800, 380); return at(540, 810, 3.2, () => p.appleNear(k, 0, 0));
    case "tej": paper(COOL); ground(530, 850, 760); return at(520, 850, 3.4, () => p.milkAndBottle(k, 0, 0));
    case "sajt": paper(COOL); ground(540, 760, 780); return at(540, 760, 3.5, () => p.cheeseNear(k, 0, 0));
    case "kenyer": paper(COOL); ground(540, 770, 760); return at(520, 770, 3.5, () => p.bread(k, 0, 0));
    case "banan": paper(COOL); ground(540, 740, 560); return at(550, 740, 3.4, () => p.bananaNear(k, 0, 0));
    case "keksz": paper(COOL); return at(530, 850, 3.5, () => p.biscuitNear(k, 0, 0));
    case "csoki": paper(); return at(540, 900, 3.8, () => p.chocolate(k, 0, 0));
    // people
    case "anya-2": case "apa": { const as = w === "apa" ? who.partner : undefined; paper(WARM);
      return big(1.3, 560, 400, () => { k.parent({ as, x: 500, y: 200, look: 1, mood: "happy", legs: "stand", left: { to: [424, 500], hand: "rest" } }); k.child({ x: 680, y: 460, mood: "happy", legs: "stand", outfit: KID, left: { to: [608, 662] }, right: { to: [756, 660] } }); k.parentArm({ as, x: 500, y: 200 }, 1, { to: [628, 556], hand: "flat", elbow: "up" }); }); }
    case "gyerek": paper(WARM); return big(1.7, 540, 664, () => k.child({ x: 540, y: 520, mood: "smile", legs: "stand", outfit: KID, ...down(540) }));
    // things
    case "kutya-2": paper(); ground(530, 900, 620); return at(520, 900, 2.45, () => p.dogSitting(k, 0, 0));
    case "konyv": paper(COOL); return at(530, 890, 3.6, () => p.bookClosed(k, 0, 0));
    case "auto": paper(COOL); ground(540, 710, 800); return at(540, 710, 2.75, () => p.car(k, 0, 0));
    case "sapka": paper(); return at(540, 860, 3.6, () => p.woollyHat(k, 0, 0));
    case "kulcs": paper(COOL); return at(535, 670, 3.2, () => p.key(k, 0, 0));
    case "telefon": paper(); return at(540, 900, 3.8, () => p.phoneNear(k, 0, 0));
    case "doboz": paper(COOL); ground(530, 830, 760); return at(530, 830, 3.3, () => p.cardboardBox(k, 0, 0));
    case "ora": paper(COOL); return at(540, 500, 7.4, () => p.clock(k, 0, 0));
    case "asztal": paper(); floor(700); return big(1.3, 540, 740, () => p.table(k, { x: 230, w: 620, top: 590, apron: 40, foot: 960 }));
    case "szek": paper(); floor(760); return big(1.5, 540, 650, () => p.chair(k, 540, { w: 190 }));
    case "iskola": paper(COOL); k.floor(735, p.GRASS, p.GRASS_D); p.schoolBuilding(k, 540, 740, 0.9); at(570, 370, 1.35, () => p.clock(k, 0, 0)); return p.bag(k, 230, 640, 230, 200);
    // sizes: the same two teddies, with the other one faded. Colours: the same splash
    case "nagy": case "kicsi": k.S(rect(-20, -20, W + 40, H + 40), C.board); p.teddy(k, 370, 880, 3.9); p.teddy(k, 850, 880, 1.2); return k.veil(w === "nagy" ? rect(735, 600, 240, 300) : rect(40, 60, 672, 860), 0.78);
    case "piros": paper(); return p.splash(k, 535, 500, 3.7, C.tomato);
    case "kek": paper(); return p.splash(k, 535, 500, 3.7, C.jumper);
    case "sarga": paper(); return p.splash(k, 535, 500, 3.7, C.mustard);
    // how the child feels
    case "ehes": paper(); p.thought(k, 770, 270, 225, 200, [440, 470]); at(770, 385, 1.6, () => p.soupBowl(k, 0, 0, 0.95));
      k.clip(rect(0, 0, W, 832), () => at(330, 520, 1.8, () => k.child({ x: 0, y: 0, mood: "oh", legs: hid("the table"), outfit: KID })));
      p.table(k, { x: 20, w: 1040, top: 830, foot: 1300 }); at(330, 842, 1.9, () => p.dinnerPlate(k, 0, 0, null)); return at(330, 520, 1.8, () => ([-1, 1] as const).forEach((d) => k.childArm({ x: 0, y: 0, outfit: KID }, d, { to: [d * 104, 168], hand: "fist" })));
    case "szomjas": paper(mix(C.board, C.mustard, 0.35)); p.thought(k, 760, 270, 200, 190, [390, 500]); at(760, 390, 3.4, () => p.tumbler(k, 0, 0));
      return big(1.9, 620, 585, () => k.child({ x: 450, y: 610, mood: "oh", legs: hid("the picture's edge"), outfit: KID, ...{ left: { to: [382, 800] }, right: { to: [494, 712], hand: "flat", elbow: "down" } } }));
    case "almos": paper(mix(C.board, C.night, 0.3)); k.window(720, 60, "night"); return big(1.55, 540, 690, () => { k.child({ x: 470, y: 560, mood: "yawn", legs: "stand", outfit: PYJAMAS, left: { to: [392, 764] }, right: { to: [586, 742], hand: "fist" } }); p.teddy(k, 610, 880, 0.75); });
    case "hideg": paper(mix(C.tile, C.white, 0.35)); [[150, 160], [330, 90], [800, 130], [950, 300], [120, 470], [900, 620], [170, 800], [960, 880]].forEach(([a, b], i) => p.snowflake(k, a, b, 40 - (i % 3) * 8));
      return big(1.6, 540, 690, () => { k.child({ x: 540, y: 560, mood: "oh", legs: "stand", outfit: COAT }); k.foldedArms({ x: 540, y: 560, outfit: COAT }); k.childHead(540, 560, "oh"); at(540, 540, 0.68, () => p.woollyHat(k, 0, 0)); ([-1, 1] as const).forEach((d) => [640, 690, 740].forEach((y) => k.L([[540 + d * 118, y], [540 + d * 128, y + 10], [540 + d * 118, y + 20], [540 + d * 128, y + 30]], 2.4))); });
    case "sirok": paper(COOL); return big(2.6, 540, 555, () => k.child({ x: 540, y: 520, mood: "crying", legs: hid("the picture's edge"), outfit: KID, ...down(540) }));
    // what the child is doing
    case "rajzolok": paper(); floor(860); p.easel(k, 700, 900, 1.35); p.catDrawing(k, 720, 420, 1.15); return big(1.25, 440, 610, () => { k.child({ x: 280, y: 560, mood: "smile", legs: "stand", outfit: KID, left: { to: [206, 762] }, right: null }); p.pencil(k, [440, 602], -46, 34, 96); k.childArm({ x: 280, y: 560, outfit: KID }, 1, { to: [382, 654], hand: "fist", elbow: "down" }); });
    case "ulok": paper(); floor(760); return big(1.5, 540, 650, () => { p.chair(k, 540, { w: 164 }); k.child({ x: 540, y: 450, mood: "smile", legs: "sit", outfit: KID, left: { to: [476, 668], hand: "flat" }, right: { to: [604, 668], hand: "flat" } }); });
    case "iszom": paper(COOL); return big(2.3, 540, 516, () => { const o = { x: 540, y: 500, outfit: KID }; k.child({ ...o, mood: "oh", legs: hid("the picture's edge") }); k.L([[541, 537], [552, 640]], 6, C.jumper); p.tumbler(k, 552, 706); k.childArm(o, -1, { to: [506, 684], hand: "grip" }); k.childArm(o, 1, { to: [597, 684], hand: "grip" }); });
    case "alszom": paper(mix(C.board, C.night, 0.35)); k.window(90, 60, "night"); return big(1.75, 850, 700, () => { p.bed(k, "up"); k.childHead(938, 592, "asleep"); });
    case "jatszom": paper(); k.rug(540, 750, 940, 250, C.leaf); return big(1.5, 540, 640, () => { k.child({ x: 470, y: 480, mood: "happy", legs: "floor", outfit: KID, left: { to: [392, 640], hand: "open" }, right: null }); p.bricks(k, 716, 812, 0.95); k.childArm({ x: 470, y: 480, outfit: KID }, 1, { to: [622, 640], hand: "open", elbow: "up" }); p.car(k, 440, 846, 0.62, C.jumper); });
    case "olvasok": paper(); floor(760); return big(1.5, 540, 650, () => { p.chair(k, 540, { w: 164 }); const o = { x: 540, y: 450, outfit: KID }, hold = (d: number) => ({ to: [540 + d * 112, 632] as [number, number], hand: "grip" as const }); k.child({ ...o, mood: "smile", legs: "sit" }); ([-1, 1] as const).forEach((d) => k.childArm(o, d, hold(d))); p.bookHeld(k, 540, 676); ([-1, 1] as const).forEach((d) => k.childHand(o, d, hold(d))); });
    // times and places
    case "reggel": p.outside(k, "morning"); return p.house(k, 760, 760, 1.7);
    case "este": p.outside(k, "evening"); return p.house(k, 760, 760, 1.9, true);
    case "konyha": paper(mix(C.leaf, C.white, 0.72)); floor(800); p.oven(k, 270, 900, 1.25); at(270, 478, 1.1, () => p.soupBowl(k, 0, 0)); p.drawers(k, 470, 478, 420, 900); at(620, 478, 1.1, () => p.mixingBowl(k, 0, 0)); p.shelf(k, 600, 250, 1.6); [650, 740, 830].forEach((x, i) => at(x, 250, 1.4, () => p.mug(k, 0, 0, [C.tomato, C.jumper, C.mustard][i]))); return;
    case "szoba": paper(); floor(720); k.window(90, 90, "day"); k.rug(420, 880, 620, 150); p.bed(k, "folded", 460, 1050, 900, 1.05); p.shelf(k, 560, 260, 1.7); at(640, 260, 0.75, () => p.teddy(k, 0, 0, 1)); at(780, 260, 0.62, () => p.bricks(k, 0, 0)); return at(330, 890, 1, () => p.ball(k, 0, -60, 60));
  }
});
