// KITCHEN · one kitchen table for four lessons: the chats "Breakfast" and "Snack time", and the stories "The cat's
// breakfast" and "Who's in the kitchen?". Each uses its own frames (src/shared/pictures.mjs). Characters come from cast.ts.
import { ell, film, mix, PAL as C, rect, W, type Arm, type ChildMood, type Kit, type ParentMood } from "./cast";
import { apple, banana, biscuit, cat, cheese, chocolateBox, crossMarks, loaf, milk, pendantLamp, plate, soupBowl, stool, table, tableUnder } from "./props";

type Look = { parent: ParentMood; child?: ChildMood; cat?: boolean };
const LOOKS: Record<string, Look> = {
  hungry: { parent: "smile", child: "oh" }, milk: { parent: "happy", child: "happy" }, cross: { parent: "unsure" }, cheese: { parent: "smile", child: "smile" }, apple: { parent: "happy", child: "happy" },
  biscuits: { parent: "unsure", child: "oh" }, biscuit: { parent: "smile", child: "happy" }, snack: { parent: "happy", child: "happy" },
  guest: { parent: "smile", cat: true }, offer: { parent: "smile", cat: true }, choose: { parent: "unsure", cat: true }, gone: { parent: "surprised" }, thief: { parent: "happy", cat: true },
  night: { parent: "surprised" }, caught: { parent: "unsure", cat: true },
};

export const kitchenScene = film("The kitchen table", ["hungry", "milk", "cross", "cheese", "apple", "biscuits", "biscuit", "snack", "guest", "offer", "choose", "gone", "thief", "night", "caught"], (k: Kit, st) => {
  const { parent, child, cat: withCat } = LOOKS[st], dark = st === "night" || st === "caught";
  const TOP = 690, TABLE = { x: 200, w: 860, top: TOP, apron: 22, foot: 910 }, under = tableUnder(TABLE);
  const hidden = { hiddenBy: "the table; drawn in the pass below it" };
  const dad = { x: 420, y: 362, look: 1 as const, mood: parent, legs: hidden }, kid = { x: 800, y: 520 };
  const someone = !!child || st === "cross";

  // ── the room ──
  k.wall(dark ? mix(C.board, C.night, 0.28) : mix(C.board, C.tile, 0.22));
  k.window(40, 70, dark ? "night" : "day", C.tile);
  if (dark) pendantLamp(k, 700);
  k.floor(740);

  // ── the people sit behind the table, on stools; their legs show under it ──
  stool(k, 424, 896, 1.05); stool(k, kid.x, 896, 0.92);
  k.clip(rect(-20, under, W + 40, 300), () => { k.parent({ ...dad, legs: "sit" }); if (someone) k.child({ ...kid, mood: child ?? "smile", legs: "sit" }); });
  k.clip(rect(-20, -20, W + 40, under + 20), () => {
    k.parent(dad);
    if (child) k.child({ ...kid, mood: child, legs: hidden });
    else if (st === "cross") { k.crossChild({ ...kid, legs: hidden }); crossMarks(k, kid.x, kid.y); }
    if (withCat && !dark) cat(k, "sitting", kid.x, 722, true, 1.5); // on the child's stool, like a guest
  });

  // ── the table and what is on it ──
  k.shadow(630, 914, 800, C.floorD);
  table(k, TABLE);
  if (["hungry", "milk", "cross", "cheese", "apple"].includes(st)) { loaf(k, 574, TOP + 12, 0.8); plate(k, 980, TOP + 16); if (st !== "cheese") cheese(k, 980, TOP + 8, 0.9); }
  if (st === "milk") milk(k, 688, TOP + 14);
  if (st === "biscuits" || st === "biscuit") { plate(k, 620, TOP + 14, 1.1); biscuit(k, 596, TOP - 18, 0.9); if (st === "biscuits") biscuit(k, 650, TOP - 18, 0.9); }
  if (st === "snack") { milk(k, 688, TOP + 14); banana(k, 585, TOP + 14); }
  if (["guest", "offer", "choose", "gone", "thief"].includes(st)) {
    plate(k, 980, TOP + 16); if (st !== "gone" && st !== "thief") cheese(k, 980, TOP + 8, 0.9);
    if (st === "gone") [[950, 0], [986, 3], [1010, -2]].forEach(([x, d]) => k.S(ell(x, TOP + 6 + d, 5, 4, 0, 8), C.mustard)); // crumbs
    if (st === "thief") cheese(k, 800, TOP + 16, 0.95);
    if (st === "choose") { soupBowl(k, 640, TOP + 16, 0.62); apple(k, 268, TOP + 14); }
  }
  if (st === "night") chocolateBox(k, 860, TOP + 14);
  if (st === "caught") { cat(k, "sitting", 800, TOP + 14, true, 1.3); chocolateBox(k, 960, TOP + 18, 0.9); }

  // ── arms, in front of the table ──
  const rest = (side: 1 | -1): Arm => ({ to: [side < 0 ? 370 : 490, TOP - 6], hand: "flat", ...(side > 0 ? { elbow: "in" as const } : {}) });
  const arms = (l: Arm, r: Arm) => { k.parentArm(dad, -1, l); k.parentArm(dad, 1, r); };
  const kids = (l: Arm, r: Arm) => { k.childArm(kid, -1, l); k.childArm(kid, 1, r); };
  const kl: Arm = { to: [766, TOP - 6], hand: "rest", elbow: "out" }, kr: Arm = { to: [890, TOP - 6], hand: "rest", elbow: "out" };
  if (st === "offer") { milk(k, 628, TOP + 14); arms(rest(-1), { to: [570, TOP - 24], hand: "rest", elbow: "down" }); }
  else if (st === "choose") arms({ to: [304, TOP - 30], hand: "rest", elbow: "down" }, { to: [560, 590], hand: "open", elbow: "down" });
  else if (st === "gone") arms(rest(-1), { to: [590, 520], hand: "open", elbow: "down" });
  else if (st === "caught" || st === "thief") arms(rest(-1), { to: [596, 560], hand: "point", elbow: "down", turn: 30 });
  else if (st !== "guest" || !withCat) arms(rest(-1), rest(1));
  else arms(rest(-1), { to: [590, 580], hand: "open", elbow: "down" });

  if (st === "hungry" || st === "biscuits") kids({ to: [712, 610], hand: "open", elbow: "down" }, kr);
  else if (st === "milk") kids(kl, { to: [884, 504], hand: "open", elbow: "out" });
  else if (st === "cheese") { cheese(k, 664, 572, 0.8); kids({ to: [684, 588], hand: "rest", elbow: "down" }, kr); }
  else if (st === "apple") { const a: Arm = { to: [902, 520], hand: "grip", elbow: "out" }; apple(k, 910, 500, 1.05); kids(kl, a); k.childHand(kid, 1, a); }
  else if (st === "biscuit") { const a: Arm = { to: [902, 520], hand: "grip", elbow: "out" }; biscuit(k, 910, 462, 1.1); kids(kl, a); k.childHand(kid, 1, a); }
  else if (st === "snack") kids(kl, { to: [884, 504], hand: "open", elbow: "out" });
});
