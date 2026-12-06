import * as T from "three";
import { Miniatures } from "./models";
import { bridgeHeight, type Bridge } from "./walking";
export function bridgeModel(mini: Miniatures, b: Bridge) {
  const g = new T.Group(),
    length = b.length;
  g.position.set((b.start.x + b.end.x) / 2, 0, (b.start.z + b.end.z) / 2);
  g.rotation.y = Math.atan2(b.end.x - b.start.x, b.end.z - b.start.z);
  const boards = Math.ceil(length / 0.22);
  for (let i = 0; i < boards; i++) {
    const z = -length / 2 + ((i + 0.5) * length) / boards,
      start = bridgeHeight(i / boards),
      end = bridgeHeight((i + 1) / boards),
      slope = -Math.atan2(end - start, length / boards),
      y = (start + end) / 2 - 0.045 / Math.cos(slope);
    const board = mini.box(
      g,
      b.width,
      0.09,
      Math.hypot(length / boards, end - start) - 0.006,
      i % 2 ? "#b98c59" : "#c99e6b",
      0,
      y,
      z,
    );
    mini.surfaces.apply(board, "wood", 1.3);
    board.rotation.x = slope;
    for (const x of [-0.48, 0.48])
      mini.cylinder(g, 0.012, 0.008, "#596454", x, y + 0.05, z, 5);
  }
  for (const x of [-b.width / 2, b.width / 2]) {
    for (let i = 0; i < 3; i++) {
      const z = -length / 2 + (i * length) / 2;
      const deck = bridgeHeight(i / 2) - 0.045;
      mini.box(g, 0.1, deck + 2, 0.1, "#8e6347", x, (deck - 0.62) / 2, z);
      mini.ball(g, 0.065, "#edcf8c", x, deck + 0.72, z);
    }
    for (const level of [0.48, 0.78])
      for (let j = 0; j < 6; j++) {
        const a = j / 6,
          b = (j + 1) / 6,
          y0 = bridgeHeight(a) + level - 0.045,
          y1 = bridgeHeight(b) + level - 0.045;
        const rail = mini.box(
          g,
          0.07,
          0.065,
          Math.hypot(length / 6, y1 - y0),
          "#91613d",
          x,
          (y0 + y1) / 2,
          ((a + b - 1) * length) / 2,
          false,
        );
        rail.rotation.x = -Math.atan2(y1 - y0, length / 6);
      }
  }
  return g;
}
