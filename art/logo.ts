// LOGO · the app icon: a home that is also a speech bubble, with a Hungarian folk tulip inside.
// Frame 0 is the icon (rounded by the phone); frame 30 has the extra margin Android needs for masks.
import { film, PAL as C, sm, W, type Kit } from "./cast";
import type { P } from "./core";

export const logo = film("Logo", ["icon", "maskable"], ({ S, Q }: Kit, st) => {
  S([[-20, -20], [W + 20, -20], [W + 20, 1020], [-20, 1020]], C.teal);
  const z = st === "maskable" ? 0.8 : 1.08, T = (a: P[]) => a.map(([x, y]): P => [540 + (x - 540) * z, 500 + (y - 540) * z]);
  const line = (a: P[], w = 11) => Q(T(a), w, 0.9);
  const runs = (a: P[], w = 11) => a.slice(1).forEach((b, i) => line([a[i], [(a[i][0] + b[0]) / 2, (a[i][1] + b[1]) / 2 + 1], b], w)); // straight sides, crisp corners
  S(T([[694, 206], [772, 206], [772, 400], [694, 330]]), C.tomato); runs([[694, 262], [694, 206], [772, 206], [772, 326]]);
  S(T([[540, 236], [840, 480], [840, 812], [474, 812], [318, 940], [352, 812], [240, 812], [240, 480]]), C.white);
  runs([[240, 520], [240, 812], [352, 812], [318, 940], [474, 812], [840, 812], [840, 520]]);
  S(T([[540, 144], [934, 466], [886, 526], [540, 246], [194, 526], [146, 466]]), C.tomato); runs([[540, 144], [934, 466], [886, 526], [540, 246], [194, 526], [146, 466], [540, 144]]);
  const y = 560, F = (a: P[]) => T(a.map(([p, q]): P => [540 + p * 2, y + q * 2]));
  S(F([[-6, 30], [6, 30], [6, 116], [-6, 116]]), C.leaf);
  [-1, 1].forEach((s) => S(sm(F([[0, 116], [s * 30, 96], [s * 60, 50], [s * 72, 26], [s * 74, 62], [s * 52, 102], [s * 18, 120]])), C.leaf));
  const cup: P[] = [[-56, -56], [-32, -28], [0, -72], [32, -28], [56, -56], [60, -8], [40, 32], [0, 44], [-40, 32], [-60, -8]];
  S(sm(F(cup)), C.tomato); S(sm(F([[0, -32], [15, -6], [0, 24], [-15, -6]])), C.moon); Q(sm(F(cup)).concat(F([cup[0]])), 9, 0.9, 4);
});
