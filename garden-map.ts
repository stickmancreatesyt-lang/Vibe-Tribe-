import * as T from "three";
import type { Miniatures } from "./models";
import { batch } from "./batch";
import { ISLAND_RADIUS } from "./district-layout";
import { pavilion } from "./pavilions";

export const atlasYaw = 0.64,
  atlasTilt = 0.91;

function foundation(m: Miniatures) {
  const base = new T.Group();
  function band(top: number, bottom: number, h: number, y: number, c: string) {
    const geo = new T.CylinderGeometry(top, bottom, h, 6);
    geo.rotateY(Math.PI / 6);
    const face = m.mesh(base, geo, c, 0, y, 0, true);
    if (h > .7) m.surfaces.apply(face, h > 1 ? "slate" : "limestone", h > 1 ? .32 : .22);
  }
  const radius = ISLAND_RADIUS;
  band(radius * 0.99, radius * 0.69, 1.56, -1.59, "#363238");
  band(radius, radius, 0.32, -0.75, "#a8d600");
  band(radius, radius, 0.77, -0.205, "#f6e6cc");
  // Fine stone joints terminate at the six edges.
  for (let i = -6; i <= 6; i++) {
    const half = Math.min(
      radius * 0.866,
      (radius - Math.abs(i)) * Math.sqrt(3),
    );
    m.box(base, 0.018, 0.009, half * 2, "#c4ad93", i, 0.185, 0, false);
    const width = 2 * (radius - Math.abs(i) / Math.sqrt(3));
    m.box(base, width, 0.009, 0.018, "#c4ad93", 0, 0.185, i, false);
  }
  batch(base, true);
  return base;
}

export function gardenStudio(
  m: Miniatures,
  room: { art: number; image?: string },
  plaza = false,
) {
  const root = new T.Group(),
    model = new T.Group(),
    sign = new T.Object3D();
  const art = room.art ?? 0;
  root.add(model, sign);
  sign.position.y = -9.8;
  const base = foundation(m);
  model.add(base);
  // Build the sculpted props only when this tile is first viewed in 3D.
  function furnish() {
    const stage = pavilion(m, art);
    const fountain = plaza ? m.flowerFountain() : undefined;
    if (fountain) {
      fountain.root.scale.setScalar(1.95);
      fountain.root.position.set(0, -0.26, -0.48);
      stage.root.add(fountain.root);
    }
    stage.root.rotation.y = atlasYaw;
    stage.root.scale.setScalar(1.46);
    stage.root.position.y = 0.19;
    model.add(stage.root);
    if (room.image) {
      const map = new T.TextureLoader().load(
        "/api/v1/image/" + encodeURIComponent(room.image),
      );
      map.colorSpace = T.SRGBColorSpace;
      m.textures.push(map);
      const frame = new T.Mesh(
        new T.PlaneGeometry(4, 4),
        new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.1 }),
      );
      frame.position.set(0, 3, 1.35);
      stage.root.add(frame);
    }
    return { ...stage, fountain };
  }
  let furnished: ReturnType<typeof furnish> | undefined;
  const lift = m.cylinder(model, 6.65, 1, "#353138", 0, -0.45, 0, 6);
  lift.rotation.y = Math.PI / 6;
  return {
    root,
    sign,
    animate(t: number, active: boolean) {
      const stage = (furnished ??= furnish());
      const rise = T.MathUtils.lerp(
        base.position.y,
        active ? 0.18 : 0,
        0.12,
      );
      base.position.y = rise;
      stage.root.position.y = rise + 0.19;
      lift.visible = rise > 0.01;
      lift.scale.y = Math.max(0.001, rise);
      lift.position.y = rise / 2 - 0.94;
      stage.animate(t);
      stage.fountain?.animate(t);
    },
  };
}

export function gardenSquare(m: Miniatures, origin: T.Vector3) {
  const root = new T.Group();
  root.userData.roomId = "tribe-center";
  const display = gardenStudio(m, { art: 0 }, true);
  display.root.position.copy(origin);
  display.root.position.y += 0.19;
  root.add(display.root);
  return {
    root,
    animate(t: number) {
      display.animate(t, false);
    },
  };
}
