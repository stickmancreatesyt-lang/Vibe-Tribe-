import * as T from "three";
import { Miniatures, palette } from "./models";

// Original rooftop sculptures give every neighbourhood its own skyline.
export function projectLandmark(
  mini: Miniatures,
  parent: T.Group,
  art: number,
) {
  const g = new T.Group(),
    c = palette[art] || palette[7];
  const ink = "#365246",
    cream = "#fff0ce";
  parent.add(g);
  const motion: ((t: number) => void)[] = [];
  mini.cylinder(g, 0.65, 0.12, c, 0, 0.04, 0, 12);
  if (art === 1) {
    mini.box(g, 0.85, 0.48, 0.42, ink, 0, 0.52, 0);
    for (const x of [-0.24, 0.24])
      mini.cylinder(g, 0.22, 0.12, cream, x, 0.91, 0, 16).rotation.x =
        Math.PI / 2;
    mini.cylinder(g, 0.21, 0.28, c, 0, 0.52, 0.34, 12).rotation.x = Math.PI / 2;
    mini.cylinder(g, 0.14, 0.04, "#82cad6", 0, 0.52, 0.49, 12).rotation.x =
      Math.PI / 2;
    mini.text(g, "ON AIR", 0, 0.15, 0.52, 1.05, "#e2776c", cream);
    const light = mini.ball(g, 0.055, "#ffe48a", 0.32, 0.68, 0.23);
    motion.push((t) => light.scale.setScalar(0.65 + Math.sin(t * 4) * 0.25));
  } else if (art === 2) {
    const rocket = new T.Group();
    g.add(rocket);
    mini.cylinder(rocket, 0.24, 1.0, cream, 0, 0.73, 0, 16);
    mini.mesh(
      rocket,
      new T.ConeGeometry(0.24, 0.45, 16),
      "#e99169",
      0,
      1.45,
      0,
    );
    mini.ball(rocket, 0.12, ink, 0, 0.9, 0.22);
    mini.ball(rocket, 0.085, "#7ddce0", 0, 0.92, 0.29);
    for (const x of [-0.3, 0.3])
      mini.box(rocket, 0.14, 0.42, 0.3, c, x, 0.36, 0);
    const flame = mini.mesh(
      rocket,
      new T.ConeGeometry(0.14, 0.4, 8),
      "#ffd674",
      0,
      0.08,
      0,
    );
    flame.rotation.z = Math.PI;
    motion.push((t) => {
      const h = Math.pow(Math.max(0, Math.sin(t * 0.6)), 3);
      rocket.position.y = h * 0.7;
      flame.scale.y = 0.4 + h * 1.5;
    });
  } else if (art === 3) {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      mini.box(
        g,
        0.65,
        0.04,
        0.04,
        ink,
        Math.cos(a) * 0.24,
        0.7 + Math.sin(a) * 0.24,
        0,
      ).rotation.z = a;
      const node = mini.box(
        g,
        0.3,
        0.3,
        0.3,
        i % 2 ? "#f9cc6c" : c,
        Math.cos(a) * 0.55,
        0.7 + Math.sin(a) * 0.55,
        0,
      );
      motion.push((t) => (node.rotation.y = t * 0.35 + i));
    }
  } else if (art === 4) {
    const bar = new T.Group();
    g.add(bar);
    bar.position.y = 0.7;
    mini.cylinder(bar, 0.06, 1.5, cream, 0, 0, 0).rotation.z = Math.PI / 2;
    for (const x of [-0.58, 0.58])
      for (const d of [-0.08, 0.08])
        mini.cylinder(bar, 0.29, 0.13, ink, x + d, 0, 0, 12).rotation.z =
          Math.PI / 2;
    motion.push((t) => (bar.position.y = 0.7 + Math.sin(t * 1.8) * 0.15));
  } else if (art === 5) {
    mini.cylinder(g, 0.08, 1.35, cream, 0, 0.75, 0);
    mini.mesh(g, new T.ConeGeometry(0.85, 0.38, 8), "#e8a569", 0, 1.44, 0);
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7,
        lamp = mini.ball(
          g,
          0.08,
          palette[i + 1],
          Math.sin(a) * 0.65,
          1.18,
          Math.cos(a) * 0.65,
        );
      motion.push((t) =>
        lamp.scale.setScalar(0.9 + Math.sin(t * 1.5 + i) * 0.15),
      );
    }
  } else if (art === 6) {
    mini.cylinder(g, 0.55, 0.16, ink, 0, 0.75, 0, 32).rotation.x = Math.PI / 2;
    mini.cylinder(g, 0.47, 0.18, cream, 0, 0.75, 0.02, 32).rotation.x =
      Math.PI / 2;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      mini.box(
        g,
        0.035,
        0.08,
        0.02,
        c,
        Math.sin(a) * 0.38,
        0.75 + Math.cos(a) * 0.38,
        0.12,
        false,
      ).rotation.z = -a;
    }
    const hand = new T.Group();
    g.add(hand);
    hand.position.set(0, 0.75, 0.15);
    mini.box(hand, 0.04, 0.33, 0.03, ink, 0, 0.14, 0);
    motion.push((t) => (hand.rotation.z = -t * 0.14));
    mini.tree(g, -0.65, 0.05, 0.55);
    mini.tree(g, 0.65, 0.05, 0.55);
  } else if (art === 7) {
    for (let i = 0; i < 3; i++) {
      const panel = new T.Group();
      g.add(panel);
      panel.position.set((i - 1) * 0.5, 0.55, 0);
      mini.box(panel, 0.42, 0.85, 0.065, cream);
      mini.box(panel, 0.32, 0.55, 0.03, palette[i + 2], 0, 0.06, 0.05);
      motion.push(
        (t) => (panel.rotation.y = Math.sin(t * 0.6 + i * 0.6) * 0.4),
      );
    }
  } else if (art === 8) {
    mini.box(g, 1.05, 0.2, 0.7, c, 0, 0.3, 0);
    mini.box(g, 0.75, 0.15, 0.28, ink, 0, 0.65, 0);
    for (const x of [-0.4, 0.4])
      mini.ball(g, 0.22, ink, x, 0.6, 0).scale.set(0.65, 1, 1);
    for (let i = 0; i < 3; i++) {
      const ring = mini.mesh(
        g,
        new T.TorusGeometry(0.3, 0.018, 5, 24),
        "#ffe18b",
        0,
        1,
        0,
      );
      ring.rotation.x = Math.PI / 2;
      motion.push((t) => {
        const k = (t * 0.4 + i / 3) % 1;
        ring.scale.setScalar(0.7 + k);
        ring.position.y = 0.9 + k * 0.5;
        ring.visible = k < 0.85;
      });
    }
  } else if (art === 9) {
    mini.box(g, 0.12, 1.4, 0.12, "#eab653", -0.45, 0.8, 0);
    mini.box(g, 1.4, 0.12, 0.12, "#eab653", 0, 1.45, 0);
    const lift = new T.Group();
    g.add(lift);
    lift.position.set(0.55, 1.05, 0);
    mini.cylinder(lift, 0.018, 0.5, ink, 0, 0, 0, 5);
    mini.box(lift, 0.3, 0.3, 0.3, "#92d4d6", 0, -0.36, 0);
    motion.push((t) => (lift.position.y = 1.05 + Math.sin(t) * 0.18));
    mini.box(g, 0.45, 0.35, 0.4, "#bd9cdb", 0, 0.3, 0);
  } else {
    for (const x of [-0.5, 0.5]) {
      mini.cylinder(g, 0.12, 0.95, cream, x, 0.62, 0, 10);
      mini.box(g, 0.34, 0.1, 0.34, cream, x, 1.1, 0);
    }
    mini.box(g, 1.4, 0.18, 0.5, "#c8ab83", 0, 1.23, 0);
    const book = new T.Group();
    g.add(book);
    book.position.y = 0.55;
    for (const x of [-0.17, 0.17])
      mini.box(book, 0.32, 0.055, 0.45, cream, x, 0, 0.25).rotation.z =
        Math.sign(x) * 0.14;
    motion.push((t) => (book.position.y = 0.55 + Math.sin(t) * 0.05));
  }
  return { group: g, animate: (t: number) => motion.forEach((f) => f(t)) };
}
