import type { RoomDesign } from "../room-design";
import * as T from "three";
import { Miniatures } from "./models";
import { inHex, streetLanding, type WalkNode, type Bridge } from "./walking";

type Point = { x: number; z: number };
type Jetty = {
  node: WalkNode;
  id: string;
  landing: Point;
  berth: Point;
  heading: number;
  boat: T.Group;
  dock: T.Group;
};
function skiff(mini: Miniatures, design?: RoomDesign["boat"]) {
  const g = new T.Group();
  const section = new T.Shape();
  section.moveTo(-0.39, -0.7);
  section.lineTo(-0.44, 0.13);
  section.quadraticCurveTo(-0.36, 0.72, 0, 0.96);
  section.quadraticCurveTo(0.36, 0.72, 0.44, 0.13);
  section.lineTo(0.39, -0.7);
  section.closePath();
  const hull = mini.mesh(
    g,
    new T.ExtrudeGeometry(section, {
      depth: 0.17,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.035,
      bevelThickness: 0.03,
    }),
    design?.color ?? "#e29b51",
    0,
    0.22,
    0,
  );
  hull.rotation.x = Math.PI / 2;
  for (const x of [-0.36, 0.36])
    mini.box(g, 0.08, 0.15, 1.08, "#fff2cc", x, 0.3, -0.11, false);
  for (const z of [-0.43, 0.12, 0.48])
    mini.box(g, 0.66, 0.09, 0.18, "#fff0ca", 0, 0.34, z);
  mini.box(g, 0.18, 0.31, 0.21, "#283f43", 0, 0.27, -0.74);
  mini.box(g, 0.08, 0.05, 0.31, "#676d66", 0.02, 0.46, -0.63);
  if (design?.kind === "sailboat") {
    mini.cylinder(g, 0.025, 1.39, "#7d5a42", 0.13, 1.03, 0.29, 8);
    const sail = new T.Shape();
    sail.moveTo(0, 0);
    sail.lineTo(0.67, 0.1);
    sail.lineTo(0, 1.08);
    sail.closePath();
    const cloth = mini.mesh(
      g,
      new T.ExtrudeGeometry(sail, { depth: 0.018, bevelEnabled: false }),
      "#fff0c8",
      0.13,
      0.57,
      0.29,
    );
    cloth.rotation.y = 1.05;
    mini.box(g, 0.24, 0.12, 0.022, design.color, 0.24, 1.66, 0.29);
  } else if (design?.kind === "cabin cruiser") {
    mini.box(g, 0.61, 0.37, 0.45, design.color, 0, 0.54, -0.41);
    mini.box(g, 0.51, 0.18, 0.018, "#bfe5e2", 0, 0.58, -0.17);
    for (const x of [-0.31, 0.31])
      mini.box(g, 0.025, 0.18, 0.31, "#bfe5e2", x, 0.58, -0.41);
    mini.box(g, 0.71, 0.07, 0.53, "#fff0c8", 0, 0.75, -0.41);
  }
  return g;
}
export function harbour(mini: Miniatures) {
  const group = new T.Group(),
    jetties: Jetty[] = [];
  let current: Jetty | undefined;
  const boat = new T.Group();
  let hull: T.Group | undefined;
  function useHull(moored: T.Group) {
    hull?.removeFromParent();
    hull = moored.clone();
    hull.position.set(0, 0, 0);
    hull.rotation.set(0, 0, 0);
    hull.visible = true;
    boat.add(hull);
  }
  group.add(boat);
  boat.visible = false;
  const wake = mini.mesh(
    boat,
    new T.RingGeometry(0.68, 0.74, 26, 1, 0, Math.PI),
    "#c5eee2",
    0,
    0.018,
    -0.73,
  );
  wake.rotation.x = -Math.PI / 2;
  let speed = 0;
  function stop() {
    if (current) current.boat.visible = true;
    current = undefined;
    boat.visible = false;
    hull?.removeFromParent();
    hull = undefined;
    speed = 0;
  }
  function build(
    nodes: WalkNode[],
    bridges: Bridge[],
    rooms: { id: string; design?: RoomDesign }[],
  ) {
    const center = nodes.filter((n) => !n.buildings.length);
    const x0 = center.reduce((s, n) => s + n.x, 0) / center.length,
      z0 = center.reduce((s, n) => s + n.z, 0) / center.length;
    // A new bridge may claim the old jetty's edge. Move the berth with its dock.
    for (const jetty of jetties.splice(0)) {
      for (const part of [jetty.dock, jetty.boat]) {
        part.removeFromParent();
        part.traverse((o) => {
          if (o instanceof T.Mesh || o instanceof T.LineSegments)
            o.geometry.dispose();
          if (o instanceof T.LineSegments) o.material.dispose();
        });
      }
    }
    for (const n of nodes.filter((n) => n.buildings.length)) {
      const outward = Math.round(
        Math.atan2(n.x - x0, n.z - z0) / (Math.PI / 3),
      );
      const a = [0, 1, -1, 2, -2, 3]
        .map((i) => ((outward + i) * Math.PI) / 3)
        .find(
          (angle) =>
            !bridges.some((bridge) => {
              const other =
                bridge.a === n ? bridge.b : bridge.b === n ? bridge.a : null;
              return (
                other &&
                (other.x - n.x) * Math.sin(angle) +
                  (other.z - n.z) * Math.cos(angle) >
                  15
              );
            }),
        );
      if (a === undefined) continue;
      const local = streetLanding(n.radius, a, 0.48);
      const landing = { x: n.x + local.x, z: n.z + local.z };
      const berth = {
        x: landing.x + Math.sin(a) * 2.1,
        z: landing.z + Math.cos(a) * 2.1,
      };
      const dock = new T.Group();
      dock.position.set(landing.x, 0, landing.z);
      dock.rotation.y = a;
      group.add(dock);
      for (let i = 0; i < 8; i++)
        mini.box(
          dock,
          0.99,
          0.075,
          0.17,
          i % 2 ? "#c09969" : "#bf8856",
          0,
          0.15 - i * 0.065,
          i * 0.18,
        );
      for (const x of [-0.46, 0.46])
        for (const z of [0.2, 1.27]) {
          mini.box(dock, 0.1, 1.45, 0.1, "#855e42", x, -0.49, z);
          mini.cylinder(dock, 0.084, 0.075, "#fff0cb", x, 0.26, z, 8);
        }
      mini.box(dock, 0.05, 1.04, 0.05, "#53644f", -0.62, 0.62, -0.14);
      mini.text(
        dock,
        "WATER TAXI",
        -0.62,
        1.17,
        -0.13,
        0.86,
        "#215954",
        "#ffe8aa",
      ).rotation.y = Math.PI;
      const moored = skiff(
        mini,
        rooms.find((r) => r.id === n.id)?.design?.boat,
      );
      moored.position.set(berth.x, -0.96, berth.z);
      moored.rotation.y = a;
      group.add(moored);
      const jetty = {
        node: n,
        id: n.id,
        landing,
        berth,
        heading: a,
        boat: moored,
        dock,
      };
      if (current?.id === n.id) {
        current = jetty;
        useHull(moored);
        moored.visible = false;
      }
      jetties.push(jetty);
    }
  }
  function near(p: Point, afloat = false) {
    return jetties.find((d) => {
      const q = afloat ? d.berth : d.landing;
      return Math.hypot(q.x - p.x, q.z - p.z) < (afloat ? 2.3 : 1.03);
    });
  }
  return {
    group,
    boat,
    build,
    stop,
    near,
    get sailing() {
      return !!current;
    },
    landing: (id: string) => jetties.find((d) => d.id === id)?.landing,
    board(p: Point) {
      const d = near(p);
      if (!d) return false;
      current = d;
      useHull(d.boat);
      d.boat.visible = false;
      boat.visible = true;
      boat.rotation.y = d.heading;
      boat.position.set(d.berth.x, -0.96, d.berth.z);
      speed = 0;
      return true;
    },
    disembark() {
      const d = current && near(boat.position, true);
      if (d) stop();
      return d;
    },
    steer(throttle: number, turn: number, dt: number, nodes: WalkNode[]) {
      speed = T.MathUtils.lerp(speed, throttle * 5.2, 1 - Math.exp(-dt * 2.5));
      boat.rotation.y -= turn * dt * 1.65;
      const a = boat.rotation.y,
        x = boat.position.x + Math.sin(a) * speed * dt,
        z = boat.position.z + Math.cos(a) * speed * dt;
      if (
        Math.hypot(x, z) < 85 &&
        !nodes.some((n) => inHex(x - n.x, z - n.z, n.radius + 0.55, 0))
      )
        boat.position.set(x, boat.position.y, z);
      else speed = 0;
      wake.visible = Math.abs(speed) > 0.25;
      wake.scale.set(1 + Math.abs(speed) * 0.08, 1 + Math.abs(speed) * 0.16, 1);
    },
    animate(t: number) {
      for (const d of jetties) {
        d.dock.position.y = d.node.elevation ?? 0;
        d.boat.position.y = -0.97 + Math.sin(t * 1.4 + d.heading) * 0.035;
        d.boat.rotation.z = Math.sin(t + d.heading) * 0.025;
      }
      boat.position.y = -0.96 + Math.sin(t * 1.7) * 0.04;
      boat.rotation.z = Math.sin(t) * 0.025;
    },
  };
}
