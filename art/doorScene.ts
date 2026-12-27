// DOOR · "Out of the door" (school-run). Characters come from cast.ts.
import { type Arm, type ChildMood, COAT, film, mix, type ParentMood, PAL as C, rect, TEE, W, type Kit } from "./cast";
import { frontDoor, clock, coatHook, shoe, bag, coatTrim, bagStraps, crossMarks } from "./props";

export const doorScene = film("Out of the door", ["refuse", "shoes", "coat", "bag", "door"], (k: Kit, st) => {
  const { S } = k;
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

  // ── the hallway ──
  k.wall();
  S(rect(-10, 712, W + 20, 30), C.shade);
  k.floor(740);

  // ── the front door, right ──
  frontDoor(k, outdoors);

  // ── the plain wall clock, no numbers, clear of the speech zone ──
  clock(k);

  // ── the hook and the coat ──
  coatHook(k, hookCoat);

  // ── the red shoes and the rucksack on the floor ──
  if (floorShoes) { shoe(k, 30, 766, 0.95); shoe(k, 96, 766, 0.95); }
  if (floorBag) bag(k, 420, 760, 130, 120);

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
  if (bagOn) bag(k, kx - 88, 596, 176, 140); // on the back, behind the child
  k.shadow(kx + 12, 904, 200, C.teal);
  const mood: Record<string, ChildMood> = { refuse: "cross", shoes: "cross", coat: "cross", bag: "happy", door: "happy" };
  const hang: { left: Arm; right: Arm } = { left: { to: [kx - 68, 722], hand: "rest" }, right: { to: [kx + 68, 722], hand: "rest" } };
  if (st === "refuse") {
    k.crossChild({ ...cm, legs: "stand", outfit });
    crossMarks(k, kx, 520);
  } else if (st === "coat") {
    k.crossChild({ ...cm, legs: "stand", outfit });
  } else if (st === "shoes") {
    k.child({ ...cm, mood: "cross", legs: "stand", outfit, ...hang });
  } else if (st === "bag") {
    k.child({ ...cm, mood: mood[st], legs: "stand", outfit, ...hang });
  } else {
    k.child({ x: kx, y: 520, mood: "happy", legs: "stand", outfit, left: { to: [kx - 58, 722], hand: "rest" }, right: { to: [kx + 105, 530], hand: "open" } });
  }
  // coat collar and two dark buttons, to match the coat on the hook
  if (coatOn) {
    coatTrim(k, kx);
  }
  // rucksack straps over both shoulders, down the front of the coat
  if (bagOn) {
    bagStraps(k, kx);
  }
});
