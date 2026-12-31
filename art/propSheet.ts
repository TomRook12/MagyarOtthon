// THE PICTURE SHEET · every pose, hand, mood, outfit and prop, with the name to call it by.
// Exported to art/sheet.webp by the scene-art skill's draw.mjs. A new prop or pose gets a cell here.
import { COAT, film, mix, PAL as C, people, PYJAMAS, rect, TEE, W, H, type ChildMood, type Hand, type Kit, type ParentMood } from "./cast";
import * as p from "./props";

export const propSheet = film("Picture sheet", ["people", "hands", "furniture", "rooms", "things", "outdoors", "grown-ups", "market", "doctor and call", "party and restaurant", "holiday and tale", "evening", "word pictures", "word pictures, 2", "word pictures, 3", "word pictures, 4", "word pictures, 5", "word pictures, 6", "word pictures, 7", "word pictures, 8", "word pictures, 9", "kitchen"], (k: Kit, page) => {
  k.S(rect(-20, -20, W + 40, H + 40), page === "outdoors" ? mix(C.leaf, C.white, 0.5) : C.board);
  // One cell: `draw` works in the picture's own coordinates; its point (ox, oy) lands at the cell's foot.
  const cell = (name: string, x: number, y: number, s: number, ox: number, oy: number, draw: () => void) => { k.place(x - ox * s, y - oy * s, s, draw); k.label(name, x, y + 26, 17); };
  k.label(page.toUpperCase(), W / 2, 30, 22);

  if (page === "people") {
    const A = { left: { to: [-66, 722] as [number, number] }, right: { to: [66, 722] as [number, number] } };
    (["smile", "happy", "oh", "asleep", "hidden"] as ChildMood[]).forEach((m, i) => cell(`child ${m}`, 100 + i * 180, 175, 0.72, 0, 600, () => k.childHead(0, 520, m)));
    cell("childHead cross", 990, 175, 0.72, 0, 600, () => k.childHead(0, 520, "cross"));
    cell("TEE, stand", 90, 490, 0.52, 0, 910, () => k.child({ x: 0, y: 520, mood: "smile", legs: "stand", ...A }));
    cell("PYJAMAS", 250, 490, 0.52, 0, 910, () => k.child({ x: 0, y: 520, mood: "smile", legs: "stand", outfit: PYJAMAS, ...A }));
    cell("COAT + coatTrim", 420, 490, 0.52, 0, 910, () => { k.child({ x: 0, y: 520, mood: "smile", legs: "stand", outfit: COAT, ...A }); p.coatTrim(k, 0); });
    cell("bag, child, bagStraps", 620, 490, 0.52, 0, 910, () => { p.bag(k, -88, 596, 176, 140); k.child({ x: 0, y: 520, mood: "happy", legs: "stand", outfit: COAT, ...A }); p.coatTrim(k, 0); p.bagStraps(k, 0); });
    cell("crossChild + crossMarks", 830, 490, 0.52, 0, 910, () => { k.crossChild({ x: 0, y: 520, legs: "stand" }); p.crossMarks(k, 0, 520); });
    cell("legs: sit", 1000, 490, 0.52, 0, 910, () => k.child({ x: 0, y: 520, mood: "smile", legs: "sit", outfit: { ...TEE, shoes: C.tomato }, ...A }));
    (["smile", "happy", "surprised", "closed", "unsure"] as ParentMood[]).forEach((m, i) => cell(`parent ${m}`, 100 + i * 170, 950, 0.58, 0, 890, () => k.parent({ x: 0, y: 300, look: i % 2 ? 1 : -1, mood: m, legs: "stand", left: { to: [-80, 600], hand: "rest" }, right: { to: [88, 600], hand: "rest" } })));
    cell("parent legs: sit", 975, 950, 0.58, 0, 890, () => { p.stool(k, 4, 890, 1.05); k.parent({ x: 0, y: 340, look: -1, legs: "sit", left: { to: [-60, 660], hand: "flat" }, right: { to: [70, 660], hand: "flat" } }); });
  }
  if (page === "hands") {
    (["open", "flat", "grip", "fist", "point", "rest"] as Hand[]).forEach((h, i) => cell(h, 100 + i * 175, 190, 2.4, 0, 4, () => k.hand([0, 0], 0, h, 1.1, 1)));
    (["out", "in", "up", "down"] as const).forEach((e, i) => cell(`elbow: ${e}`, 140 + i * 265, 530, 0.72, 0, 380, () => { k.child({ x: 0, y: 100, mood: "smile", legs: { hiddenBy: "the sheet" }, right: { to: [120, 200], hand: "open", elbow: e }, left: { to: [-60, 300] } }); }));
    cell("armsFirst: hands over the face", 160, 900, 0.8, 0, 380, () => k.child({ x: 0, y: 100, mood: "hidden", legs: { hiddenBy: "the sheet" }, armsFirst: true, left: { to: [-48, 128], hand: "flat" }, right: { to: [48, 128], hand: "flat" } }));
    cell("arm, thing, childHand", 530, 900, 0.8, 0, 380, () => { const o = { x: 0, y: 100 }; k.child({ ...o, mood: "happy", legs: { hiddenBy: "the sheet" } }); ([-1, 1] as const).forEach((s) => k.childArm(o, s, { to: [s * 104, 186], hand: "grip" })); p.paper(k, -108, 160, 216, 180); p.catDrawing(k, 0, 220, 0.75); ([-1, 1] as const).forEach((s) => k.childHand(o, s, { to: [s * 104, 186], hand: "grip" })); });
    cell("chinOnArms at a table", 890, 900, 0.8, 0, 380, () => { k.clip(rect(-200, -100, 400, 300), () => k.child({ x: 0, y: 110, mood: "cross", legs: { hiddenBy: "the table" } })); p.table(k, { x: -170, w: 340, top: 190, apron: 22, foot: 380 }); k.chinOnArms(0, 190); });
  }
  if (page === "furniture") {
    cell("table", 260, 260, 0.6, 590, 902, () => p.table(k));
    cell("table, apron: 22", 800, 260, 0.6, 590, 902, () => p.table(k, { apron: 22 }));
    cell("chair", 100, 600, 0.55, 110, 920, () => p.chair(k, 110));
    cell("stool", 260, 600, 0.7, 160, 890, () => p.stool(k));
    cell("sofa", 480, 600, 0.6, 888, 900, () => p.sofa(k));
    cell("shelf", 700, 600, 0.9, 973, 290, () => p.shelf(k));
    cell("nightLight", 920, 600, 0.75, 145, 256, () => p.nightLight(k, null));
    cell('bed "folded"', 180, 950, 0.55, 820, 945, () => p.bed(k, "folded"));
    cell('bed "up"', 530, 950, 0.55, 820, 945, () => p.bed(k, "up"));
    cell('bed "made", w: 290', 870, 950, 0.55, 890, 945, () => p.bed(k, "made", 290));
  }
  if (page === "rooms") {
    (["night", "day", "dusk"] as const).forEach((t, i) => cell(`k.window ${t}`, 120 + i * 210, 270, 0.65, 188, 340, () => k.window(70, 70, t, i % 2 ? C.tile : C.tomato)));
    cell("k.rug", 860, 150, 0.6, 0, 60, () => k.rug(0, 0, 500, 120)); cell("bathMat", 860, 270, 0.8, 244, 940, () => p.bathMat(k));
    cell("frontDoor", 120, 650, 0.45, 900, 742, () => p.frontDoor(k, false)); cell("frontDoor open", 320, 650, 0.45, 900, 812, () => p.frontDoor(k, true));
    cell("curtain drawn", 540, 650, 0.38, 202, 865, () => p.curtain(k, true)); cell("curtain", 720, 650, 0.38, 83, 865, () => p.curtain(k, false));
    cell("pendantLamp", 900, 660, 0.8, 470, 330, () => p.pendantLamp(k));
    cell("tub + tap + foam", 250, 950, 0.62, 734, 890, () => { p.foam(k, [[560, 580, 28], [620, 572, 32], [680, 578, 28]]); p.tub(k); p.tap(k); });
    cell("towel", 600, 940, 0.7, 406, 565, () => p.towel(k)); cell("coatHook", 750, 940, 0.7, 175, 432, () => p.coatHook(k, true)); cell("clock", 920, 940, 1, 430, 214, () => p.clock(k));
  }
  if (page === "things") {
    cell('cat "sitting"', 110, 270, 1, 540, 890, () => p.cat(k, "sitting", 520, 890)); cell("tailUp", 300, 270, 1, 540, 890, () => p.cat(k, "sitting", 520, 890, true));
    cell('cat "sniffing"', 500, 270, 0.9, 540, 912, () => p.cat(k, "sniffing", 540, 890)); cell('"asleep"', 745, 270, 0.62, 560, 920, () => p.cat(k, "asleep", 560, 916));
    cell('"asleep in a sock"', 960, 270, 0.55, 610, 920, () => p.cat(k, "asleep in a sock", 560, 916));
    cell("teddy", 90, 500, 0.9, 0, 0, () => p.teddy(k, 0, 0, 1)); cell("teddyHead", 230, 500, 0.9, 0, 45, () => p.teddyHead(k, 0, 0, 1));
    cell("duck", 380, 500, 1, 0, 36, () => p.duck(k, 0, 0)); cell("soupBowl", 580, 500, 0.8, 610, 630, () => p.soupBowl(k)); cell("bowlHat", 780, 500, 0.8, 0, 6, () => p.bowlHat(k, 0, 0));
    cell("spoon", 970, 500, 1, 70, 20, () => p.spoon(k, [0, 0], [140, 4], 24, 15));
    cell("book", 110, 700, 1, 610, 698, () => p.book(k)); cell("lifted, written", 300, 700, 0.95, 610, 698, () => p.book(k, { lifted: true, written: true }));
    cell("milk", 455, 700, 1, 985, 694, () => p.milk(k)); cell("pencil", 580, 700, 1, 65, 14, () => p.pencil(k, [0, 0], 1, 0, 130));
    cell("paper + catDrawing", 740, 700, 0.75, 108, 184, () => { p.paper(k, 0, 0, 216, 180); p.catDrawing(k, 108, 60, 0.75); });
    cell("shampoo", 870, 700, 1, 935, 268, () => p.shampoo(k)); cell("shampooPouring", 1000, 700, 1, 0, 80, () => p.shampooPouring(k, 0, 0));
    cell("foldedTee", 100, 930, 0.8, 160, 702, () => p.foldedTee(k)); cell("trousersOver", 270, 930, 0.8, 160, 792, () => p.trousersOver(k)); cell("trousersHeld", 420, 930, 0.8, 0, 190, () => p.trousersHeld(k, 0, 0));
    cell("sockFoot", 580, 930, 0.7, 385, 960, () => p.sockFoot(k)); cell("shoe", 720, 930, 0.85, 58, 122, () => p.shoe(k, 0, 0, 0.95)); cell("bag", 850, 930, 0.8, 65, 122, () => p.bag(k, 0, 0, 130, 120)); cell("clothesHeap, soaps", 990, 930, 0.7, 262, 912, () => { p.clothesHeap(k); p.soaps(k, 230, 840); });
  }
  if (page === "outdoors") {
    cell("swingSet", 210, 480, 0.62, p.PX, 890, () => p.swingSet(k, p.REST, true)); cell("swingSet HIGH", 610, 480, 0.62, p.PX, 890, () => p.swingSet(k, p.HIGH, true));
    cell("tree", 930, 480, 1, 0, 300, () => p.tree(k, 0, 0, 100, 120, 300));
    cell("gate", 150, 880, 1, 560, 742, () => p.gate(k)); cell("bench", 420, 880, 1, 925, 906, () => p.bench(k)); cell("ball", 640, 880, 1, 0, 74, () => p.ball(k, 0, 0, 66)); cell("lamp", 880, 880, 1, 900, 744, () => p.lamp(k, 900));
  }
  if (page === "grown-ups") {
    const who = people(k), hands = { left: { to: [-80, 600] as [number, number], hand: "rest" as const }, right: { to: [88, 600] as [number, number], hand: "rest" as const } };
    (["partner", "grandma", "grandpa", "doctor", "seller", "waiter", "older", "friendA", "friendB", "poor", "prince"] as const).forEach((n, i) => cell(`as: ${n}`, 56 + i * 97, 860, 0.42, 0, 890, () => k.parent({ as: who[n], x: 0, y: 300, look: i < 3 ? 1 : -1, mood: "smile", legs: "stand", ...hands })));
  }
  if (page === "market") {
    cell("stallPosts, stallFront, awning", 250, 460, 0.48, 350, 890, () => { p.stallPosts(k, 0, 70, 700, 640); p.stallFront(k, 18, 640, 670); p.awning(k, 0, 70, 700); });
    cell("crate", 690, 460, 1, 80, 0, () => p.crate(k, 0, 0, 160, C.leaf)); cell("crate, r: 11", 900, 460, 1, 80, 0, () => p.crate(k, 0, 0, 160, p.GRAPE, 11));
    cell("scales", 120, 800, 1.2, 0, 0, () => p.scales(k, 0, 0)); cell("scales, full", 300, 800, 1.2, 0, 0, () => p.scales(k, 0, 0, true)); cell("basket", 480, 800, 1.1, 0, 0, () => p.basket(k, 0, 0)); cell("basket, full", 660, 800, 1.1, 0, 0, () => p.basket(k, 0, 0, true));
    cell("carrot", 790, 800, 1.2, 0, 0, () => p.carrot(k, [0, 0], [10, -60])); cell("coins", 890, 800, 1.4, 0, 0, () => p.coins(k, 0, -10)); cell("shoppingList", 1000, 800, 1.2, 37, 104, () => p.shoppingList(k, 0, 0));
  }
  if (page === "doctor and call") {
    cell("couch", 270, 440, 0.95, 235, 200, () => p.couch(k, 0, 0, 470)); cell("eyeChart", 640, 440, 1.2, 65, 190, () => p.eyeChart(k, 0, 0)); cell("plaster", 860, 440, 2, 0, 9, () => p.plaster(k, 0, 0));
    cell("stethoscope", 160, 880, 1.2, 0, 290, () => p.stethoscope(k, 0, 0)); cell("stethoscope, in use", 420, 880, 1.2, -60, 290, () => p.stethoscope(k, 0, 0, [-130, 200])); cell("screen", 780, 880, 0.75, 250, 380, () => p.screen(k, 0, 0, 500, 360, () => k.parent({ as: people(k).grandma, x: 250, y: 160, look: 1, mood: "happy", legs: { hiddenBy: "the screen" } })));
  }
  if (page === "party and restaurant") {
    cell("balloon", 90, 300, 1.2, 0, 180, () => p.balloon(k, 0, 0, C.tomato, [20, 180])); cell("partyHat", 240, 300, 1.2, 0, 0, () => p.partyHat(k, 0, 0, C.teal));
    (["lit", "blown", "sparks", "out"] as const).forEach((f, i) => cell(`candle "${f}"`, 390 + i * 170, 300, 1.2, 0, 0, () => p.candle(k, 0, 0, C.tomato, f)));
    cell("present", 160, 580, 1.4, 0, 0, () => p.present(k, 0, 0, 110, C.red)); cell("tableCloth", 600, 580, 1, 240, 76, () => p.tableCloth(k, 0, 0, 480));
    cell("dinnerPlate", 140, 860, 1.2, 0, 0, () => p.dinnerPlate(k, 0, 0)); cell("dinnerPlate, null", 330, 860, 1.2, 0, 0, () => p.dinnerPlate(k, 0, 0, null)); cell("steam", 480, 860, 1.4, 0, 0, () => p.steam(k, 0, 0));
    cell("tumbler", 610, 860, 1.4, 0, 0, () => p.tumbler(k, 0, 0)); cell("tumbler, spilt", 820, 860, 1.2, 0, 0, () => p.tumbler(k, 0, 0, true)); cell("pad", 980, 860, 1.3, 0, 38, () => p.pad(k, 0, 0));
  }
  if (page === "holiday and tale") {
    cell("suitcaseBack, suitcaseFront", 260, 290, 0.95, 200, 0, () => { p.suitcaseBack(k, 0, 0, 400); p.suitcaseFront(k, 0, 0, 400); }); cell("suitcaseFront, suitcaseLid", 780, 290, 0.95, 200, 0, () => { p.suitcaseFront(k, 0, 0, 400); p.suitcaseLid(k, 0, 0, 400); });
    cell("well", 190, 880, 0.8, 0, 0, () => p.well(k, 0, 0)); cell("castle", 520, 880, 0.9, 0, 0, () => p.castle(k, 0, 0)); cell("frog", 760, 880, 0.9, 0, 0, () => p.frog(k, 0, 0)); cell("frog, speaking", 960, 880, 0.9, 0, 0, () => p.frog(k, 0, 0, true));
  }
  if (page === "evening") {
    cell("mug", 110, 340, 1.4, 0, 0, () => p.mug(k, 0, 0)); cell("phone", 280, 340, 1.4, 0, 38, () => p.phone(k, 0, 0)); cell("glass", 430, 340, 1.4, 0, 0, () => p.glass(k, 0, 0)); cell("boardGame", 720, 340, 1.4, 0, 0, () => p.boardGame(k, 0, 0));
    cell("drawers", 270, 860, 1, 100, 890, () => p.drawers(k, 0, 650, 200)); cell("drawers, open", 720, 860, 1, 100, 890, () => p.drawers(k, 0, 650, 200, 890, true));
  }
  // Drawn for art/wordPics.ts, about 200 across at s = 1
  if (page === "word pictures") {
    ([["appleNear", () => p.appleNear(k, 0, 0)], ["cheeseNear", () => p.cheeseNear(k, 0, 0)], ["bread", () => p.bread(k, 0, 0)], ["bananaNear", () => p.bananaNear(k, 0, 0)], ["biscuitNear", () => p.biscuitNear(k, 0, 0)], ["chocolate", () => p.chocolate(k, 0, 0)], ["car", () => p.car(k, 0, 0)], ["key", () => p.key(k, 0, 0)], ["woollyHat", () => p.woollyHat(k, 0, 0)], ["cardboardBox", () => p.cardboardBox(k, 0, 0)], ["bricks", () => p.bricks(k, 0, 0)], ["milkAndBottle", () => k.place(0, 0, 0.95, () => p.milkAndBottle(k, 0, 0))], ["dogSitting", () => k.place(0, 0, 0.7, () => p.dogSitting(k, 0, 0))]] as [string, () => void][])
      .forEach(([n, d], i) => cell(n, 130 + (i % 5) * 205, 280 + Math.floor(i / 5) * 310, 0.78, 0, 0, d));
  }
  if (page === "word pictures, 2") {
    cell("bookClosed", 130, 300, 0.95, 0, 0, () => p.bookClosed(k, 0, 0)); cell("bookHeld", 400, 300, 0.85, 0, 0, () => p.bookHeld(k, 0, 0)); cell("phoneNear", 660, 300, 0.95, 0, 0, () => p.phoneNear(k, 0, 0)); cell("thought", 910, 300, 0.8, 0, 130, () => p.thought(k, 0, 0, 120, 90, [-130, 130]));
    cell("splash", 150, 610, 0.9, 0, 110, () => p.splash(k, 0, 0, 1, C.tomato)); cell("easel", 420, 640, 0.6, 0, 0, () => p.easel(k, 0, 0)); cell('"crying"', 660, 610, 1, 0, 80, () => k.childHead(0, 0, "crying")); cell('"yawn"', 870, 610, 1, 0, 80, () => k.childHead(0, 0, "yawn"));
    cell('legs: "floor"', 160, 950, 0.7, 0, 310, () => k.child({ x: 0, y: 0, mood: "happy", legs: "floor", left: { to: [-74, 190] }, right: { to: [74, 190] } }));
    cell('outside "morning"', 480, 950, 0.25, 540, 1000, () => k.clip(rect(0, 0, W, H), () => p.outside(k, "morning"))); cell('outside "evening"', 800, 950, 0.25, 540, 1000, () => k.clip(rect(0, 0, W, H), () => p.outside(k, "evening")));
  }
  if (page === "word pictures, 3") {
    ([["notes", () => p.notes(k, 0, -90)], ["tooth", () => p.tooth(k, 0, 0)], ["toothbrush", () => p.toothbrush(k, 0, 0)], ["soapBar", () => p.soapBar(k, 0, 0)], ["comb", () => p.comb(k, 0, -90)], ["pyjamas", () => p.pyjamas(k, 0, -140)], ["pillowBig", () => p.pillowBig(k, 0, 0)], ["blanket", () => p.blanket(k, 0, 0)], ["eggs", () => p.eggs(k, 0, 0)], ["butter", () => p.butter(k, 0, 0)], ["honey", () => p.honey(k, 0, 0)], ["jam", () => p.jam(k, 0, 0)], ["ham", () => p.ham(k, 0, 0)], ["spoonUp", () => p.spoonUp(k, 0, 0)], ["fork", () => p.fork(k, 0, 0)], ["knife", () => p.knife(k, 0, 0)], ["plateTop", () => p.plateTop(k, 0, -90)], ["coffee", () => p.coffee(k, 0, 0)], ["pouring", () => p.pouring(k, 0, 0)], ["mugNear", () => p.mugNear(k, 0, 0)]] as [string, () => void][])
      .forEach(([n, d], i) => cell(n, 120 + (i % 5) * 205, 240 + Math.floor(i / 5) * 230, 0.62, 0, 0, d));
  }
  if (page === "word pictures, 4") {
    ([["shop", () => p.shop(k, 0, 0)], ["slide", () => p.slide(k, 0, 0)], ["busSide", () => p.busSide(k, 0, 0)], ["train", () => p.train(k, 0, 0)], ["bicycle", () => p.bicycle(k, 0, 0)], ["busStop", () => p.busStop(k, 0, 0)], ["pot", () => p.pot(k, 0, 0)], ["sink", () => p.sink(k, 0, 0)], ["sugar", () => p.sugar(k, 0, 0)], ["salt", () => p.salt(k, 0, 0)], ["bigCake", () => p.bigCake(k, 0, 0)], ["wideBowl", () => p.wideBowl(k, 0, 0)], ["tv", () => p.tv(k, 0, 0)], ["cloud", () => p.cloud(k, 0, 0)], ["snowman", () => p.snowman(k, 0, 0)], ["openUmbrella", () => p.openUmbrella(k, 0, 0)], ["babySitting", () => p.babySitting(k, 0, 0)]] as [string, () => void][])
      .forEach(([n, d], i) => cell(n, 120 + (i % 5) * 205, 230 + Math.floor(i / 5) * 230, 0.34, 0, 0, d));
    cell("flower", 570, 920, 0.9, 0, 0, () => p.flower(k, 0, 0, C.tomato)); cell("fence", 680, 920, 0.9, 0, 0, () => p.fence(k, 0, 0, 150)); cell("heart, drop", 900, 890, 0.9, 0, 0, () => { p.heart(k, 0, -40); p.drop(k, 70, -36, 2); });
  }
  if (page === "word pictures, 5") {
    (["clean", "dirty", "wet"] as const).forEach((h, i) => cell(`tee "${h}"`, 170 + i * 260, 270, 0.6, 0, 0, () => p.tee(k, 0, h === "wet" ? -220 : -110, h))); cell("towelRail", 930, 270, 0.6, 0, 0, () => p.towelRail(k, 0, -230));
    (["sad", "scared", "shout"] as const).forEach((m, i) => cell(`"${m}"`, 130 + i * 190, 560, 0.9, 0, 80, () => k.childHead(0, 0, m))); cell("girl", 720, 560, 0.9, 0, 80, () => k.childHead(0, 0, "smile", true)); cell("broom", 880, 560, 0.5, 0, 0, () => p.broom(k, [120, -20], [0, -330]));
    (["run", "jump"] as const).forEach((g, i) => cell(`legs: "${g}"`, 220 + i * 320, 950, 0.7, 0, 390, () => k.child({ x: 0, y: 0, mood: "happy", legs: g, left: { to: [-74, 190] }, right: { to: [74, 190] } }))); cell("water, thermometer", 850, 880, 0.2, 540, 1000, () => { k.clip(rect(0, 0, W, H), () => p.water(k, 500)); p.thermometer(k, [200, 300], [800, 200]); });
  }
  if (page === "word pictures, 6") {
    cell("earNear", 170, 300, 0.8, 0, 130, () => p.earNear(k, 0, 0)); cell("quilt", 480, 300, 0.9, 0, 100, () => p.quilt(k, 0, 0)); cell("handbag", 740, 300, 1.4, 0, 100, () => p.handbag(k, 0, 0)); cell("wheat", 930, 300, 1.3, 0, 60, () => p.wheat(k, 0, 0));
    cell("flourHeap", 170, 560, 1, 0, 0, () => p.flourHeap(k, 0, 0));
  }
  if (page === "word pictures, 7") {
    ([["vacuum", () => p.vacuum(k, 0, 0)], ["dress", () => p.dress(k, 0, 0)], ["washer", () => p.washer(k, 0, 0)], ["exerciseBook", () => p.exerciseBook(k, 0, 0)], ["gymBag", () => p.gymBag(k, 0, 0)], ["sandwich", () => p.sandwich(k, 0, 0)], ["till", () => p.till(k, 0, 0)], ["bankCard", () => p.bankCard(k, 0, 0)], ["money", () => p.money(k, 0, 0)], ["potatoes", () => p.potatoes(k, 0, 0)], ["tomato", () => p.tomato(k, 0, 0)], ["onion", () => p.onion(k, 0, 0)], ["grapes", () => p.grapes(k, 0, 0)], ["medicine", () => p.medicine(k, 0, 0)], ["thermometerBig", () => p.thermometerBig(k, 0, 0)], ["laptop", () => p.laptop(k, 0, 0)], ["letter", () => p.letter(k, 0, 0)], ["messageBubble", () => p.messageBubble(k, 0, 0)], ["mapSheet", () => p.mapSheet(k, 0, 0)], ["trophy", () => p.trophy(k, 0, 0)]] as [string, () => void][])
      .forEach(([n, d], i) => cell(n, 120 + (i % 5) * 205, 240 + Math.floor(i / 5) * 230, 0.62, 0, 0, d));
  }
  if (page === "word pictures, 8") {
    ([["horse", () => p.horse(k, 0, 0)], ["cow", () => p.cow(k, 0, 0)], ["bird", () => p.bird(k, 0, 0)], ["fish", () => p.fish(k, 0, 0)], ["rabbit", () => p.rabbit(k, 0, 0)], ["mouse", () => p.mouse(k, 0, 0)], ["church", () => p.church(k, 0, 0)], ["fountain", () => p.fountain(k, 0, 0)], ["plane", () => p.plane(k, 0, 0)], ["ship", () => p.ship(k, 0, 0)], ["carFront", () => p.carFront(k, 0, 0)], ["signpost", () => p.signpost(k, 0, 0)]] as [string, () => void][])
      .forEach(([n, d], i) => cell(n, 120 + (i % 5) * 205, 240 + Math.floor(i / 5) * 230, [0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.34, 0.62, 0.62, 0.62, 0.42, 0.62][i], 0, 0, d));
    (["post", "chemist", "hospital"] as const).forEach((b, i) => cell(`building "${b}"`, 560 + i * 190, 700, 0.3, 0, 0, () => p.building(k, 0, 0, b)));
    cell("bridge", 200, 930, 0.3, 0, 280, () => p.bridge(k, 0, 0)); cell("flats", 460, 930, 0.5, 0, 0, () => p.flats(k, 0, 0, 200, 340, C.teal)); (["left", "right", "up"] as const).forEach((d, i) => cell(`arrowSign "${d}"`, 640 + i * 150, 930, 0.35, 0, 360, () => p.arrowSign(k, 0, 0, d)));
  }
  if (page === "word pictures, 9") {
    cell("bin", 130, 280, 0.7, 0, 0, () => p.bin(k, 0, 0)); cell("bin, full", 330, 280, 0.7, 0, 0, () => p.bin(k, 0, 0, 1, true)); cell("pen", 540, 280, 0.6, 0, 110, () => p.pen(k, 0, 0)); cell("sorenKnee", 780, 280, 0.6, 0, 170, () => p.sorenKnee(k, 0, 0)); cell("tissue", 970, 280, 1, 0, 40, () => p.tissue(k, 0, 0));
    cell('ticket "star"', 170, 520, 0.8, 0, 66, () => p.ticket(k, 0, 0, "star")); cell('ticket "train"', 430, 520, 0.8, 0, 66, () => p.ticket(k, 0, 0, "train")); cell("framed", 680, 520, 0.7, 0, 96, () => p.framed(k, 0, 0)); cell("bookFlat", 920, 520, 0.8, 0, 0, () => p.bookFlat(k, 0, 0, 80, C.tomato));
    cell("barbell", 170, 740, 0.7, 0, 62, () => p.barbell(k, 0, 0)); cell("ring", 400, 740, 0.7, 0, 80, () => p.ring(k, 0, 0, 80, 80)); cell("noGo", 600, 740, 0.7, 0, 90, () => p.noGo(k, 0, 0, 80)); cell("backOfHead", 800, 740, 0.9, 0, 80, () => p.backOfHead(k, 0, 0)); cell("plainCandle", 120, 950, 0.55, 0, 0, () => { p.plainCandle(k, -60, 0, 100, C.tomato); p.plainCandle(k, 60, 0, 20, C.tomato); }); cell("scarf", 940, 950, 0.7, 0, 200, () => p.scarf(k, 0, 0, 180)); cell("bunting", 540, 930, 0.8, 200, 130, () => p.bunting(k, 0, 0, 400));
  }
  if (page === "kitchen") {
    cell("plate", 160, 260, 1, 0, 0, () => p.plate(k, 0, 0)); cell("cheese", 420, 260, 1, 0, 0, () => p.cheese(k, 0, 0)); cell("loaf", 680, 260, 1, 0, 0, () => p.loaf(k, 0, 0)); cell("apple", 920, 260, 1, 0, 0, () => p.apple(k, 0, 0));
    cell("biscuit", 160, 480, 1, 0, 30, () => p.biscuit(k, 0, 0)); cell("banana", 420, 480, 1, 0, 0, () => p.banana(k, 0, 0)); cell("chocolateBox", 720, 480, 1, 0, 0, () => p.chocolateBox(k, 0, 0));
    cell("mixingBowl", 160, 740, 0.9, 0, 0, () => p.mixingBowl(k, 0, 0)); cell("flourBag", 420, 740, 0.8, 0, 0, () => p.flourBag(k, 0, 0)); cell("egg", 620, 740, 1, 0, 0, () => p.egg(k, 0, 0)); cell("cake", 860, 740, 0.9, 0, 0, () => p.cake(k, 0, 0));
  }
});
