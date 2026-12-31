// MARKET · "At the market stall" (4.3 At the shop). Characters come from cast.ts. A sunny square, then the kitchen at home.
import { film, mix, PAL as C, people, rect, TEE, W, type Kit } from "./cast";
import { awning, basket, coins, crate, GRAPE, house, scales, shoppingList, stallFront, stallPosts, table } from "./props";

const KID = { ...TEE, shoes: C.tomato };

export const marketScene = film("At the market stall", ["choose", "weigh", "pay", "home"], (k: Kit, st) => {
  const { S } = k, who = people(k);

  if (st === "home") {
    // the kitchen: everything but what was on the list
    const mum = { x: 270, y: 300 }, dad = { x: 800, y: 300, as: who.partner };
    k.wall(mix(C.board, C.mustard, 0.12)); k.window(440, 60, "day"); k.floor(740);
    k.parent({ ...mum, look: 1, mood: "surprised", legs: "stand" }); k.parent({ ...dad, look: -1, mood: "happy", legs: "stand" });
    table(k, { x: 90, w: 900, top: 640 });
    basket(k, 380, 640, true);
    k.parentArm(mum, -1, { to: [180, 632], hand: "rest" }); k.parentArm(mum, 1, { to: [470, 500], hand: "open", elbow: "down" });
    k.parentArm(dad, 1, { to: [896, 632], hand: "rest" });
    shoppingList(k, 590, 430, 1.15); k.parentArm(dad, -1, { to: [680, 530], hand: "fist", elbow: "down" });
    return;
  }

  // ── the square ──
  const mum = { x: 300, y: 300 }, seller = { x: 770, y: 330, as: who.seller }, X = 458, TOP = 640;
  S(rect(-20, -20, W + 40, 780), mix(C.tile, C.white, 0.55)); house(k, 110, 740, 1.2); k.floor(740, C.shade, mix(C.shade, C.dark, 0.2));

  // ── the stall and its seller ──
  stallPosts(k, X - 22, 70, 640, TOP);
  k.parent({ ...seller, look: -1, mood: st === "choose" ? "smile" : "happy", legs: { hiddenBy: "the stall" } });
  awning(k, X - 22, 70, 640); stallFront(k, X, TOP, 598);
  if (st !== "pay") k.parentArm(seller, 1, { to: [905, 590], hand: "rest", elbow: "out" });
  if (st === "choose") k.parentArm(seller, -1, { to: [610, 486], hand: "open", elbow: "down" });
  crate(k, X + 12, TOP, 140, C.tomato, 18); crate(k, X + 164, TOP, 140, GRAPE, 11); scales(k, 832, TOP, st === "weigh"); crate(k, 906, TOP, 140, C.leaf, 18);
  if (st === "weigh") { k.parentArm(seller, -1, { to: [780, 505], hand: "rest", elbow: "out" }); }

  // ── the parent, then the child with the basket, both in front ──
  k.shadow(304, 898, 230, C.floorD); k.shadow(122, 908, 180, C.floorD);
  k.parent({ ...mum, look: 1, mood: st === "pay" ? "happy" : "smile", legs: "stand", left: { to: [222, 590], hand: "rest" } });
  const kid = { x: 114, y: 520 };
  k.child({ ...kid, mood: st === "choose" ? "oh" : st === "weigh" ? "happy" : "smile", outfit: KID, legs: "stand", left: { to: [54, 706], hand: "rest" } });
  basket(k, 192, 822, st === "pay"); k.childArm(kid, 1, { to: [192, 686], hand: "fist", elbow: "out" });
  if (st === "choose") k.parentArm(mum, 1, { to: [456, 500], hand: "point", elbow: "down", turn: 70 });
  if (st === "weigh") k.parentArm(mum, 1, { to: [396, 590], hand: "rest", elbow: "out" });
  if (st === "pay") {
    k.parentArm(mum, 1, { to: [530, 500], hand: "open", elbow: "down" });
    k.parentArm(seller, -1, { to: [640, 516], hand: "open", elbow: "down" }); k.parentArm(seller, 1, { to: [905, 590], hand: "rest", elbow: "out" }); coins(k, 594, 508);
  }
});
