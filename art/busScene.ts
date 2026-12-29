// BUS · "On the bus" (3.4). Characters come from cast.ts. Inside a bus, two seats side by side, a big window behind them.
import { film, mix, PAL as C, TEE, type Kit } from "./cast";
import { busCushion, busPole, busSeat, busWindow, dog, house } from "./props";

const KID = { ...TEE, shoes: C.tomato };
const KX = 295, PX = 765; // the child's seat and the parent's seat (their middles); both faces are at 520 and 380
const LAP_L = 730; // where hands rest on laps

export const busScene = film("On the bus", ["sit", "window", "stop"], (k: Kit, st) => {
  // ── inside the bus: a cream wall, the floor, the window behind the seats ──
  k.wall(mix(C.board, C.mustard, 0.22));
  k.floor(850, mix(C.shade, C.dark, 0.3), mix(C.shade, C.dark, 0.45));
  busWindow(k, () => {
    if (st === "window") dog(k, 622, 366, 0.8, 1);
    if (st === "stop") house(k, 640, 360, 0.8);
  });

  // ── the two seats, and the pole between them ──
  busSeat(k, KX);
  busSeat(k, PX);
  busPole(k, 530);

  // ── the child, sitting on the left seat ──
  if (st === "sit") {
    k.crossChild({ x: KX, y: 520, legs: "sit", outfit: KID }); // arms folded, a cross face
  } else if (st === "window") {
    k.child({ x: KX, y: 520, mood: "oh", legs: "sit", outfit: KID,
      left: { to: [KX - 40, LAP_L], hand: "rest" }, right: { to: [420, 530], hand: "point", elbow: "out" } });
  } else {
    k.child({ x: KX, y: 520, mood: "asleep", legs: "sit", outfit: KID,
      left: { to: [KX - 40, LAP_L], hand: "rest" }, right: { to: [KX + 40, LAP_L], hand: "rest" } });
  }

  // ── the parent, sitting on the right seat ──
  const mood = st === "window" ? "happy" : "smile";
  k.parent({ x: PX, y: 380, look: -1, mood, legs: "sit",
    left: { to: [PX - 62, LAP_L - 14], hand: "rest" }, right: { to: [PX + 62, LAP_L - 14], hand: "rest" } });

  // ── the seat cushions last, so the thighs go behind their front edge ──
  busCushion(k, KX);
  busCushion(k, PX);
});
