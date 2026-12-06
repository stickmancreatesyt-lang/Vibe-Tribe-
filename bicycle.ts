import * as T from "three";
import { batch } from "./batch";
import type { Miniatures } from "./models";

export function bicycle(m: Miniatures) {
  const root = new T.Group(),
    frame = new T.Group();
  root.add(frame);
  type Point = [number, number, number];
  function tube(g: T.Group, a: Point, b: Point, r: number, color: string) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      direction = end.clone().sub(start);
    const rod = m.cylinder(g, r, direction.length(), color, 0, 0, 0, 8);
    rod.position.lerpVectors(start, end, 0.5);
    rod.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      direction.normalize(),
    );
  }
  const coral = "#e97554",
    iron = "#314349",
    rim = "#d8dbca";
  const wheels = [-0.34, 0.39].map((z) => {
    const wheel = new T.Group();
    root.add(wheel);
    wheel.position.set(0, 0.219, z);
    for (const [r, t, c] of [
      [0.195, 0.024, iron],
      [0.181, 0.008, rim],
    ] as const) {
      m.mesh(wheel, new T.TorusGeometry(r, t, 7, 32), c).rotation.y =
        Math.PI / 2;
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 8,
        dy = Math.cos(a) * 0.179,
        dz = Math.sin(a) * 0.179;
      tube(wheel, [0, -dy, -dz], [0, dy, dz], 0.0035, rim);
    }
    batch(wheel);
    return wheel;
  });
  const rear: Point = [0, 0.219, -0.34],
    front: Point = [0, 0.219, 0.39],
    crank: Point = [0, 0.2, -0.035],
    seat: Point = [0, 0.47, -0.16],
    head: Point = [0, 0.47, 0.27];
  for (const [a, b] of [
    [rear, crank],
    [rear, seat],
    [crank, seat],
    [seat, head],
    [crank, head],
    [head, front],
  ] as const)
    tube(frame, a, b, 0.017, coral);
  tube(frame, seat, [0, 0.55, -0.19], 0.015, rim);
  m.box(frame, 0.12, 0.04, 0.16, "#694e47", 0, 0.55, -0.18);
  tube(frame, head, [0, 0.61, 0.25], 0.014, rim);
  tube(frame, [-0.137, 0.61, 0.25], [0.137, 0.61, 0.25], 0.015, iron);
  m.box(frame, 0.1, 0.085, 0.065, "#ffdf95", 0, 0.54, 0.325);
  batch(frame, true);
  root.visible = false;
  return {
    root,
    roll(distance: number) {
      for (const wheel of wheels) wheel.rotation.x += distance / 0.219;
    },
  };
}
