import * as T from "three";
import { seatedNeighbour } from "./neighbours";
import { batch } from "./batch";
import { pavilion } from "./pavilions";
import { gardenStudio } from "./garden-map";
import { Miniatures, palette, point, type Model } from "./models";
import {
  buildingAngle,
  islandPlots,
  ISLAND_RADIUS,
} from "./district-layout";
import { islandHost, streetLanding } from "./walking";
import { profileFor } from "../portfolios";
import { shopfront, streetStyle, overviewShop } from "./high-street";
import { projectLandmark } from "./landmarks";

export type Campus = Model & {
  detail: (value: boolean, onMap: boolean) => void;
  sign: T.Object3D;
  elevate: (value: number) => void;
  inside: (index: number) => void;
  buildings: T.Group[];
  cameraObstacles: () => T.Object3D[];
};
// Repeating masonry keeps each new tier distinct, including on very tall islands.
export const TILE_RISE = 2.1;
function foundationWall(color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const paint = canvas.getContext("2d")!;
  paint.fillStyle = "#d4c6aa";
  paint.fillRect(0, 0, 256, 96);
  for (let row = 0; row < 2; row++) {
    for (let x = -32 + row * 32; x < 256; x += 64) {
      paint.fillStyle = row ? "#b8b0a1" : "#e5d9be";
      paint.fillRect(x + 1, row * 33 + 7, 62, 31);
    }
  }
  paint.fillStyle = color;
  paint.fillRect(0, 76, 256, 10);
  paint.fillStyle = "#50564d";
  paint.fillRect(0, 86, 256, 10);
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  const geometry = new T.CylinderGeometry(ISLAND_RADIUS * .992, ISLAND_RADIUS * .992, 1, 6, 1, true);
  geometry.rotateY(Math.PI / 6);
  const wall = new T.Mesh(geometry, new T.MeshLambertMaterial({map, flatShading: true}));
  geometry.addEventListener("dispose", () => map.dispose());
  wall.receiveShadow = wall.castShadow = true;
  return wall;
}
export function createCampus(mini: Miniatures, r: any): Campus {
  const root = new T.Group(),
    terrain = new T.Group(),
    detail = new T.Group(),
    distant = new T.Group(),
    motions: ((t: number) => void)[] = [];
  const c = palette[r.art] || palette[7];
  const plots = islandPlots(r.design);
  const landmarkSlot = plots.find(p => p.slot === 3)?.slot ?? plots[0]?.slot;
  let insideIndex = -1;
  root.position.copy(point(r.pos));
  root.userData.roomId = r.id;
  let exhibit: ReturnType<typeof gardenStudio> | undefined;
  root.add(terrain, detail, distant);
  mini.slab(terrain, ISLAND_RADIUS);
  for (const [i, prop] of (r.design?.props || []).entries()) {
    const a = ((i * 2 + 1) * Math.PI) / 3,
      x = 2.35 * Math.sin(a),
      z = 2.35 * Math.cos(a);
    if (prop === "flower beds") {
      for (const dx of [-0.28, 0, 0.28]) mini.planter(terrain, x + dx, z);
    } else if (prop === "benches") {
      mini.bench(terrain, x, z, a);
    } else {
      mini.cylinder(terrain, 0.038, 1.27, "#745f47", x, 0.8, z, 8);
      mini.box(terrain, 0.42, 0.25, 0.035, r.design.color, x + 0.21, 1.32, z);
    }
  }
  // A ring promenade and eight paths leave generous space between buildings.
  const ring = mini.mesh(
    terrain,
    new T.RingGeometry(5.95, 6.45, 64),
    "#e5d7b0",
    0,
    0.15,
    0,
  );
  ring.rotation.x = -Math.PI / 2;
  mini.surfaces.apply(mini.cylinder(terrain, 3.8, 0.035, "#f1e7ce", 0, 0.155, 0, 48), "tile", .48);
  mini.cylinder(terrain, 0.86, 0.16, "#dce7c6", 0, 0.25, 0, 32);
  mini.cylinder(terrain, 0.68, 0.03, "#6cc8cf", 0, 0.34, 0, 32);
  mini.cylinder(terrain, 0.09, 0.65, "#f4ecd5", 0, 0.62, 0, 12);
  mini.cylinder(terrain, 0.33, 0.1, "#f4ecd5", 0, 0.45, 0, 24);
  const ripple = mini.mesh(
    detail,
    new T.TorusGeometry(0.45, 0.014, 4, 24),
    "#d0f7df",
    0,
    0.37,
    0,
  );
  ripple.rotation.x = Math.PI / 2;
  motions.push((t) => ripple.scale.setScalar(0.8 + Math.sin(t * 2) * 0.2));
  mini.text(terrain, r.name.toUpperCase(), -1.8, 0.75, 1.7, 1.8, c, "#243e32");
  mini.box(terrain, 0.06, 0.6, 0.06, "#586c4c", -2.5, 0.4, 1.7);
  mini.box(terrain, 0.06, 0.6, 0.06, "#586c4c", -1.1, 0.4, 1.7);
  // Keep every landing open, including edges that gain a neighbour later.
  for (let i = 0; i < 6; i++) {
    const edge = (i * Math.PI) / 3;
    const end = streetLanding(ISLAND_RADIUS, edge, 0.08);
    const length = Math.hypot(end.x, end.z);
    const angle = Math.atan2(end.x, end.z);
    const mid = (length + 3.62) / 2;
    const lane = mini.box(
      terrain,
      1.04,
      0.018,
      length - 3.62,
      "#e5d7b0",
      Math.sin(angle) * mid,
      0.152,
      Math.cos(angle) * mid,
      false,
    );
    mini.surfaces.apply(lane, "limestone", .65);
    lane.rotation.y = angle;
    mini.lamp(
      terrain,
      Math.sin(angle) * 3.06 + 0.89 * Math.cos(angle),
      Math.cos(angle) * 3.06 - 0.89 * Math.sin(angle),
    );
    const corner = edge + Math.PI / 6;
    mini.tree(terrain, Math.sin(corner) * 7.03, Math.cos(corner) * 7.03, 0.79);
  }
  const benches = [[-1.8, 0], [1.8, 0], [.98, -1.85]];
  for (const [x, z] of benches)
    mini.bench(terrain, x, z, Math.atan2(-x, -z));
  const buildings: T.Group[] = [],
    roofs: T.Group[] = [],
    walls: T.Group[] = [];
  const rooftop = new T.Group();
  let foundation: ReturnType<typeof foundationWall> | undefined;
  plots.forEach((b) => {
    const index = b.slot;
    const path = mini.box(
      terrain,
      0.7,
      0.018,
      1.5,
      "#e5d7b0",
      b.x * 0.63,
      0.155,
      b.z * 0.63,
      false,
    );
    mini.surfaces.apply(path, "limestone", .65);
    path.rotation.y = buildingAngle(b);
    const low = new T.Group();
    low.position.set(b.x, 0, b.z);
    low.rotation.y = buildingAngle(b);
    const style = streetStyle(r.art, index, r.design);
    const top = overviewShop(mini, low, style);
    if (index === landmarkSlot) {
      rooftop.position.copy(low.position);
      rooftop.rotation.copy(low.rotation);
      const landmark = projectLandmark(mini, rooftop, r.art).group;
      batch(landmark);
      landmark.position.y = top;
    }
    distant.add(low);
  });
  function buildStreet() {
    benches.forEach(([x, z], i) => {
      if (i === r.art % benches.length) return;
      const guest = seatedNeighbour(mini, (r.art ?? 0) * 2 + i);
      guest.root.position.set(x, .43, z);
      guest.root.rotation.y = Math.atan2(-x, -z);
      detail.add(guest.root);
      motions.push(guest.animate);
    });
    const display = pavilion(mini, r.art);
    display.root.position.set(0, 0.39, 0);
    display.root.scale.setScalar(0.17);
    display.root.rotation.y = 0.52;
    detail.add(display.root);
    motions.push(display.animate);
    plots.forEach((b) => {
      const index = b.slot;
      const g = new T.Group(),
        roof = new T.Group(),
        wall = new T.Group(),
        furnished = new T.Group(),
        animated = new T.Group();
      g.position.set(b.x, 0, b.z);
      g.rotation.y = buildingAngle(b);
      g.userData.building = index;
      detail.add(g);
      g.add(wall, roof, furnished, animated);
      buildings[index] = g;
      roofs[index] = roof;
      walls[index] = wall;
      const style = streetStyle(r.art, index, r.design),
        facade = style.paint,
        color = style.sign;
      mini.box(furnished, 2.35, 0.12, 2.1, "#ead7b3", 0, 0.23, 0);
      mini.surfaces.apply(mini.box(wall, 2.2, 1.38, 0.12, facade, 0, 0.95, -0.95), style.facade);
      for (const x of [-1.05, 1.05])
        mini.surfaces.apply(mini.box(wall, 0.1, 1.38, 1.92, facade, x, 0.95, 0), style.facade);
      const roofline = shopfront(mini, wall, roof, style, b.short, r.name);
      mini.box(furnished, 1, 0.07, 0.33, "#e6cc9e", 0, 0.2, 1.11);
      mini.planter(furnished, -0.89, 1.21);
      // Different interior layouts tell eight different chapters of the business.
      mini.box(furnished, 0.76, 0.02, 0.8, color, 0, 0.3, 0.1, false);
      const desk = (x: number, z: number) => {
        mini.box(furnished, 0.7, 0.06, 0.38, "#c39a70", x, 0.68, z);
        for (const ox of [-0.26, 0.26])
          mini.box(furnished, 0.05, 0.36, 0.05, "#69775b", x + ox, 0.48, z);
      };
      const screen = (x: number, y: number, z: number) => {
        mini.box(furnished, 0.46, 0.31, 0.055, "#3e5145", x, y, z);
        mini.box(furnished, 0.38, 0.23, 0.025, color, x, y, z + 0.04, false);
      };
      if (index === 0) {
        desk(0, -0.45);
        mini.text(furnished, "WELCOME, NEIGHBOUR", 0, 1.25, -0.88, 1.65, color);
        for (const x of [-0.7, 0.7]) mini.tree(furnished, x, -0.5, 0.4);
      }
      if (index === 1) {
        desk(-0.42, -0.45);
        screen(-0.42, 0.89, -0.5);
        mini.box(furnished, 0.43, 0.35, 0.4, color, 0.6, 0.49, -0.25);
        mini.text(furnished, "THE MAKER", 0, 1.2, -0.88, 1.5);
      }
      if (index === 2) {
        for (let i = 0; i < 3; i++) {
          mini.box(
            furnished,
            0.48,
            0.55,
            0.055,
            "#c89a69",
            -0.64 + i * 0.64,
            1.04,
            -0.88,
          );
          mini.box(
            furnished,
            0.4,
            0.43,
            0.06,
            palette[(r.art + i) % 11],
            -0.64 + i * 0.64,
            1.04,
            -0.84,
            false,
          );
        }
        mini.box(furnished, 0.6, 0.45, 0.45, "#eee4c6", -0.6, 0.51, 0.15);
        mini.ball(furnished, 0.2, color, -0.6, 0.92, 0.15);
      }
      if (index === 3) {
        desk(0, -0.5);
        screen(-0.2, 0.92, -0.54);
        for (let i = 0; i < 3; i++)
          mini.box(
            furnished,
            0.15,
            0.14,
            0.15,
            palette[i + 2],
            0.13 + i * 0.17,
            0.79,
            -0.45,
          );
        for (let i = 0; i < 3; i++)
          mini.box(
            furnished,
            0.4,
            0.13,
            0.28,
            "#657765",
            -0.78,
            0.4 + i * 0.2,
            0.18,
          );
      }
      if (index === 4) {
        mini.box(furnished, 1.5, 0.7, 0.06, "#a88058", 0, 1.02, -0.86);
        for (let i = 0; i < 6; i++)
          mini.box(
            furnished,
            0.34,
            0.2,
            0.03,
            i % 2 ? "#ffedc6" : "#e8efdc",
            -0.5 + (i % 3) * 0.5,
            0.84 + Math.floor(i / 3) * 0.33,
            -0.81,
            false,
          );
        desk(-0.45, 0.05);
        screen(-0.45, 0.89, -0.04);
      }
      if (index === 5) {
        for (let i = 0; i < 4; i++) {
          const x = (i % 2 ? 1 : -1) * 0.67,
            z = -0.55 + Math.floor(i / 2) * 0.7;
          mini.planter(furnished, x, z);
          mini.cylinder(furnished, 0.12, 0.3, "#d0b26e", x, 0.64, z);
          mini.ball(furnished, 0.12, "#f2d991", x, 0.86, z);
        }
        mini.text(furnished, "EVERY SMALL STEP", 0, 1.24, -0.87, 1.6);
      }
      if (index === 6) {
        mini.cylinder(furnished, 0.4, 0.06, "#c3976b", 0, 0.64, -0.3);
        mini.cylinder(furnished, 0.05, 0.35, "#5d7158", 0, 0.45, -0.3);
        for (const x of [-0.7, 0.7])
          mini.box(furnished, 0.38, 0.26, 0.65, color, x, 0.43, -0.4);
        for (let i = 0; i < 4; i++)
          mini.ball(
            furnished,
            0.07,
            palette[i + 1],
            -0.7 + i * 0.46,
            1.35,
            -0.4,
          );
      }
      if (index === 7) {
        desk(0, -0.45);
        mini.box(furnished, 0.4, 0.25, 0.25, color, 0, 0.85, -0.45);
        mini.box(furnished, 0.25, 0.025, 0.02, "#394f43", 0, 0.89, -0.31);
        mini.text(furnished, "LET’S CONNECT", 0, 1.26, -0.88, 1.5, color);
      }
      const ornament = mini.ball(animated, 0.075, "#ffe1a0", 0.42, 1.44, 1.12);
      motions.push((t) =>
        ornament.scale.setScalar(0.8 + Math.sin(t * 1.8 + index) * 0.2),
      );
      if (index === 0) {
        const flag = mini.box(animated, 0.4, 0.23, 0.025, c, 0.8, 2.2, 0);
        mini.cylinder(roof, 0.022, 0.7, "#50624e", 0.6, 2.1, 0, 6);
        motions.push((t) => (flag.rotation.y = Math.sin(t * 1.4) * 0.18));
      }
      if (index === 1) {
        const reel = mini.cylinder(
          animated,
          0.13,
          0.05,
          color,
          -0.7,
          1.18,
          -0.63,
        );
        reel.rotation.x = Math.PI / 2;
        motions.push((t) => (reel.rotation.z = t * 0.5));
      }
      if (index === 2) {
        const sculpture = mini.mesh(
          animated,
          new T.OctahedronGeometry(0.17),
          color,
          -0.6,
          0.98,
          0.15,
        );
        motions.push((t) => (sculpture.rotation.y = t * 0.7));
      }
      if (index === 3) {
        const orb = mini.ball(animated, 0.09, "#b8f4d7", 0.6, 0.93, -0.45);
        motions.push((t) => (orb.position.y = 0.93 + Math.sin(t * 2) * 0.07));
      }
      if (index === 4) {
        const paper = mini.box(
          animated,
          0.22,
          0.012,
          0.2,
          "#ffedc6",
          -0.45,
          0.74,
          0.05,
          false,
        );
        motions.push(
          (t) => (paper.position.z = 0.05 + Math.sin(t * 0.8) * 0.06),
        );
      }
      if (index === 5) {
        const leaf = mini.ball(animated, 0.12, "#78b57b", -0.67, 1.08, -0.55);
        leaf.scale.set(0.7, 1.4, 0.7);
        motions.push((t) => (leaf.rotation.z = Math.sin(t * 1.3) * 0.2));
      }
      if (index === 6) {
        const lantern = mini.ball(animated, 0.08, "#ffe0a0", 0.7, 1.4, -0.4);
        motions.push(
          (t) => (lantern.position.y = 1.4 + Math.sin(t * 1.7) * 0.04),
        );
      }
      if (index === 7) {
        const flag = mini.box(
          animated,
          0.1,
          0.18,
          0.025,
          "#df8764",
          0.25,
          1,
          -0.45,
        );
        motions.push((t) => (flag.rotation.z = Math.sin(t * 0.8) * 0.2));
      }
      if (index === landmarkSlot) {
        const icon = projectLandmark(mini, animated, r.art);
        icon.group.position.y = roofline;
        motions.push((t) => {
          icon.group.visible = insideIndex !== index;
          icon.animate(t);
        });
      }
      const photo =
        index === 2
          ? profileFor(r)?.gallery[0]
          : index === 0 && r.image
            ? "/api/v1/image/" + r.image
            : undefined;
      if (photo) {
        const map = new T.TextureLoader().load(photo);
        map.colorSpace = T.SRGBColorSpace;
        mini.textures.push(map);
        const picture = new T.Mesh(
          new T.PlaneGeometry(1.35, 0.68),
          new T.MeshBasicMaterial({ map }),
        );
        picture.position.set(0, 1.05, -0.76);
        furnished.add(picture);
      }
      batch(wall, true);
      batch(roof, true);
      batch(furnished, true);
    });
  }
  // The street kiosk marks the meeting spot for every project's local host.
  const kiosk = new T.Group();
  kiosk.position.set(islandHost.x - 0.63, 0, islandHost.z - 0.5);
  kiosk.rotation.y = 2.1;
  terrain.add(kiosk);
  mini.box(kiosk, 0.39, 0.91, 0.29, "#263c41", 0, 0.6, 0);
  mini.box(kiosk, 0.3, 0.29, 0.04, "#8ce0cb", 0, 0.8, 0.16, false);
  mini.text(kiosk, "INFO", 0, 0.49, 0.17, 0.29, "#263c41", "#fff4d9");

  const { host, arm } = mini.person(detail, c, r.art);
  host.position.set(islandHost.x, 0.14, islandHost.z);
  batch(terrain);
  batch(distant);
  distant.add(rooftop);
  detail.visible = false;
  return {
    root,
    studio: detail,
    host,
    arm,
    targetHeight: 0,
    elevate(value) {
      root.position.y = value;
      if (!foundation && value > 0) {
        foundation = foundationWall(r.design?.color || c);
        root.add(foundation);
      }
      if (!foundation) return;
      foundation.visible = value > 0;
      foundation.scale.y = Math.max(.001, value);
      foundation.position.y = -.88 - value / 2;
      foundation.material.map!.repeat.set(6, value / TILE_RISE);
    },
    buildings,
    get sign() {
      return exhibit?.sign ?? root;
    },
    detail(value, onMap) {
      if (r.design?.layout === "placed" || (r.design && !r.image)) onMap = false;
      if (onMap && !exhibit) {
        exhibit = gardenStudio(mini, r);
        root.add(exhibit.root);
      }
      if (exhibit) exhibit.root.visible = onMap;
      terrain.visible = !onMap;
      if (value && !buildings.length) buildStreet();
      detail.visible = value && !onMap;
      distant.visible = !value && !onMap;
    },
    cameraObstacles() {
      return detail.visible
        ? roofs
            .filter((_, i) => i !== insideIndex)
            .concat(walls.filter((_, i) => i !== insideIndex))
        : [distant];
    },
    inside(index) {
      insideIndex = index;
      if (index < 0) {
        roofs.forEach((roof) => {
          roof.visible = true;
          roof.position.y = 0;
        });
        walls.forEach((wall) => (wall.scale.y = 1));
      }
    },
    animate(t, active) {
      if (exhibit?.root.visible) {
        exhibit.animate(t, active);
        return;
      }
      if (!detail.visible) return;
      roofs.forEach((roof, i) => {
        roof.position.y +=
          ((i === insideIndex ? 1.5 : 0) - roof.position.y) * 0.18;
        roof.visible = i !== insideIndex || roof.position.y < 1.3;
        walls[i].scale.y +=
          ((i === insideIndex ? 0.18 : 1) - walls[i].scale.y) * 0.2;
      });
      motions.forEach((f) => f(t));
      arm.rotation.z = active
        ? -0.85 + Math.sin(t * 6) * 0.23
        : Math.sin(t * 2) * 0.06;
    },
  };
}
