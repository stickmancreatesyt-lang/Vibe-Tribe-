import * as T from "three";
import { Miniatures } from "./models";
import {
  upperFloorNames,
  districtBuildings,
  districtContent,
} from "./district";
import { flowerButterfly, seatedNeighbour } from "./neighbours";
import { projectLandmark } from "./landmarks";
import { studioArchitecture } from "./studio-architecture";
import { studioPrint } from "./studio-prints";
import { streetStyle } from "./high-street";
import { WalkerMotion, findWalkPath } from "./walking";

type Position = { x: number; z: number };
export function createInterior(room: any, index: number, level = 0) {
  const mini = new Miniatures(),
    scene = new T.Scene(),
    g = new T.Group(),
    shell = new T.Group();
  scene.background = new T.Color("#bddbd5");
  scene.add(g, shell);
  const style = streetStyle(room.art, index, room.design),
    chapter = districtBuildings[index],
    content = districtContent(room, chapter.key);
  const cream = "#f9e8c6",
    wood = "#a96040",
    ink = "#29474a",
    brass = "#e9b45a";
  const shadows = new T.DirectionalLight("#fff1d3", 2);
  shadows.position.set(-3, 7, 3);
  scene.add(shadows, new T.HemisphereLight("#fff7e7", "#c4b19e", 1.65));
  const blockers: { x: number; z: number; w: number; d: number }[] = [];
  const solid = (x: number, z: number, w: number, d: number) =>
    blockers.push({ x, z, w, d });
  mini.box(g, 6.5, 0.18, 5.6, wood, 0, -0.1, 0);
  for (let i = 0; i < 22; i++) {
    const z = -2.67 + i * 0.25;
    const board = mini.box(
      g,
      6.35,
      0.035,
      0.245,
      ["#dbb685", "#e4bf90", "#d7af7e"][i % 3],
      0,
      0.006,
      z,
      false,
    );
    mini.surfaces.apply(board, "wood", 0.72);
    for (let j = 0; j < 2; j++)
      mini.box(
        g,
        0.015,
        0.006,
        0.24,
        wood,
        -2.4 + (i % 3) * 0.6 + j * 2.85,
        0.027,
        z,
        false,
      );
  }
  mini.surfaces.apply(
    mini.box(g, 2.35, 0.025, 2.75, style.paint, 0, 0.043, 0.25, false),
    "cloth",
    2,
  );
  for (const x of [-1.09, 1.09])
    mini.box(g, 0.036, 0.012, 2.6, brass, x, 0.061, 0.25, false);
  mini.surfaces.apply(
    mini.box(g, 6.46, 2.95, 0.16, cream, 0, 1.46, -2.75),
    style.facade,
    0.7,
  );
  for (const x of [-3.18, 3.18]) {
    mini.surfaces.apply(
      mini.box(shell, 0.14, 2.95, 5.5, cream, x, 1.46, 0),
      "plaster",
      1.25,
    );
    mini.box(shell, 0.17, 0.72, 5.53, style.brick, x, 0.37, 0);
  }
  for (let i = 0; i < 17; i++)
    mini.box(
      g,
      0.025,
      0.7,
      0.045,
      style.paint,
      -3 + i * 0.375,
      0.39,
      -2.64,
      false,
    );
  mini.box(g, 6.36, 0.7, 0.08, style.brick, 0, 0.37, -2.66);
  mini.box(g, 6.4, 0.07, 0.13, brass, 0, 0.76, -2.62);
  for (const x of [-1.98, 1.98])
    mini.box(shell, 2.48, 2.75, 0.13, cream, x, 1.37, 2.74);
  for (const x of [-0.68, 0.68])
    mini.box(shell, 0.09, 1.75, 0.13, style.paint, x, 0.88, 2.73);
  mini.box(shell, 1.45, 0.11, 0.13, style.paint, 0, 1.78, 2.73);
  mini.text(
    shell,
    level ? "LIFT" : "EXIT",
    0,
    1.79,
    2.64,
    0.5,
    ink,
    cream,
  ).rotation.y = Math.PI;
  mini.text(
    g,
    room.name.toUpperCase(),
    0,
    2.63,
    -2.63,
    2.0,
    style.brick,
    cream,
  );
  mini.text(
    g,
    level ? upperFloorNames[level] : (style.name ?? chapter.name),
    0,
    2.17,
    -2.61,
    2.75,
    ink,
    cream,
  );
  studioArchitecture(mini, g, room.art, index, true);
  studioPrint(mini, g, room.art, index, -2.3, 2.06, -2.6, 0.8);
  const motions: ((t: number) => void)[] = [];
  const seed = (room.art ?? 0) + index + level;
  let seatsOccupied = 0, cups = 0;
  const table = (x: number, z: number, w: number, d: number) => {
    mini.surfaces.apply(mini.box(g, w, 0.12, d, wood, x, 0.77, z), "wood", 1);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        mini.box(
          g,
          0.09,
          0.72,
          0.09,
          ink,
          x + sx * (w / 2 - 0.1),
          0.38,
          z + sz * (d / 2 - 0.1),
        );
    solid(x, z, w, d);
    if (cups++ === 0) {
      const cx = x + w * .36, cz = z + d * .18;
      mini.cylinder(g, .063, .106, "#e49b58", cx, .883, cz);
      mini.cylinder(g, .052, .009, "#6b4938", cx, .938, cz);
      mini.mesh(g, new T.TorusGeometry(.035, .01, 5, 10), "#e49b58", cx + .066, .894, cz);
      const steam = [0, 1, 2].map(() => mini.ball(g, .018, "#f7e8d7", cx, 1, cz));
      motions.push(t => steam.forEach((puff, i) => {
        const rise = ((t * .48 + i / 3 + seed * .13) % 1);
        const size = Math.sin(rise * Math.PI);
        puff.position.set(cx + .031 * Math.sin(5 * rise + seed), .95 + .21 * rise, cz);
        puff.scale.set(size * .75, size * 1.38, size * .75);
      }));
    }
  };
  const seat = (x: number, z: number) => {
    mini.box(g, 0.64, 0.37, 0.57, style.paint, x, 0.26, z);
    mini.box(g, 0.64, 0.38, 0.12, style.brick, x, 0.51, z - 0.24);
    solid(x, z, 0.64, 0.57);
    if (seatsOccupied++ === 0) {
      const guest = seatedNeighbour(mini, seed);
      guest.root.position.set(x, .445, z);
      g.add(guest.root);
      motions.push(guest.animate);
    }
  };
  const computer = (x: number, z: number) => {
    mini.box(g, 0.81, 0.52, 0.09, ink, x, 1.16, z);
    mini.box(g, 0.71, 0.41, 0.02, "#80babc", x, 1.17, z + 0.06, false);
    mini.box(g, 0.12, 0.18, 0.11, ink, x, 0.91, z);
    mini.box(g, 0.55, 0.035, 0.18, cream, x, 0.86, z + 0.21);
  };
  const plant = (x: number, z: number) => {
    mini.cylinder(g, 0.23, 0.38, "#cf8058", x, 0.2, z, 10);
    for (let i = 0; i < 7; i++) {
      let a = i * 2.4;
      const leaf = mini.ball(
        g,
        0.19,
        i % 2 ? "#417b58" : "#80ab68",
        x + Math.sin(a) * 0.13,
        0.54 + (i % 3) * 0.11,
        z + Math.cos(a) * 0.13,
      );
      leaf.scale.set(0.52, 1.6, 0.75);
      leaf.rotation.z = Math.sin(a) * 0.6;
    }
    solid(x, z, 0.5, 0.5);
  };
  const shelf = (x: number, z: number) => {
    mini.box(g, 1.25, 1.5, 0.34, wood, x, 0.78, z);
    for (let j = 0; j < 3; j++) {
      mini.box(g, 1.13, 0.4, 0.12, ink, x, 0.36 + j * 0.43, z + 0.15);
      for (let i = 0; i < 6; i++)
        mini.box(
          g,
          0.11,
          0.25 + (i % 3) * 0.035,
          0.18,
          [style.paint, cream, brass, style.brick][(i + j) % 4],
          x - 0.43 + i * 0.157,
          0.34 + j * 0.43,
          z + 0.21,
        );
    }
    solid(x, z, 1.25, 0.5);
  };
  const artworks: T.Object3D[] = [];
  const frame = (
    x: number,
    z: number,
    src: string | undefined,
    title: string,
    w: number,
  ) => {
    const panel = new T.Group();
    panel.position.set(x, 1.42, z);
    g.add(panel);
    mini.box(panel, w + 0.1, 0.98, 0.12, ink);
    if (src) {
      mini.text(panel, title, 0, 0, 0.069, w - 0.04, style.brick, cream);
      const imageMaterial = new T.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
      });
      let map = new T.TextureLoader().load(src, (tex) => {
        imageMaterial.map = tex;
        imageMaterial.opacity = 1;
        imageMaterial.needsUpdate = true;
        const aspect = tex.image.width / tex.image.height,
          target = w / 0.88;
        if (aspect > target) {
          tex.repeat.x = target / aspect;
          tex.offset.x = (1 - tex.repeat.x) / 2;
        } else {
          tex.repeat.y = aspect / target;
          tex.offset.y = 1 - tex.repeat.y;
        }
      });
      map.colorSpace = T.SRGBColorSpace;
      mini.textures.push(map);
      const screen = new T.Mesh(new T.PlaneGeometry(w, 0.88), imageMaterial);
      screen.position.z = 0.075;
      panel.add(screen);
    } else {
      mini.box(panel, w - 0.08, 0.83, 0.03, style.paint, 0, 0, 0.085);
      mini.text(panel, title, 0, 0, 0.11, w - 0.14, style.paint, cream);
    }
    artworks.push(panel);
  };
  const pictures = content.items?.filter((item) => item.image) || [];
  const hero = content.image || pictures[0]?.image;
  if (level > 0) {
    const item =
      content.items?.[Math.min(level - 1, (content.items?.length || 1) - 1)];
    frame(
      0,
      -2.53,
      item?.image || hero,
      item?.title || style.name || chapter.name,
      2.35,
    );
    if (level === 1) {
      shelf(-2.15, -2.23);
      seat(-1.7, -0.67);
      seat(1.7, -0.67);
      plant(2.63, -1.84);
    }
    if (level === 2) {
      table(-1.75, -1.48, 1.75, 0.85);
      computer(-1.7, -1.58);
      table(1.72, -1.48, 1.5, 0.72);
      mini.box(g, 0.65, 0.16, 0.43, brass, 1.68, 0.92, -1.47);
      seat(-1.92, -0.4);
    }
    if (level === 3) {
      shelf(-2.2, -2.22);
      shelf(2.2, -2.22);
      table(-1.64, -0.52, 1.3, 0.68);
      for (let j = 0; j < 4; j++)
        mini.box(
          g,
          0.43,
          0.065,
          0.35,
          j % 2 ? style.brick : brass,
          -1.64,
          0.88 + 0.065 * j,
          -0.52,
        );
    }
    if (level === 4) {
      for (const x of [-2, 2])
        for (const z of [-1.95, -0.86, 0.27]) plant(x, z);
      seat(0, -1.19);
    }
  } else {
    if (index === 0) {
      table(-1.65, -1, 1.8, 0.65);
      computer(-1.65, -1.1);
      seat(2, -0.8);
      plant(2.4, -2);
      frame(0, -2.56, hero, room.name, 1.6);
    }
    if (index === 1) {
      table(-1.7, -1.55, 1.7, 0.7);
      computer(-1.7, -1.6);
      seat(-2.1, -0.7);
      shelf(1.9, -2.24);
      frame(0, -2.56, hero, content.title, 1.65);
    }
    if (index === 2) {
      const items = pictures.slice(0, 3);
      if (items.length) {
        items.forEach((item, i) =>
          frame(
            (i - (items.length - 1) / 2) * 2.05,
            -2.55,
            item.image,
            item.title,
            1.85,
          ),
        );
      } else frame(0, -2.55, hero, room.name, 2.15);
      for (const x of [-1.92, 1.92]) {
        mini.cylinder(g, 0.46, 0.64, cream, x, 0.32, -0.64, 6);
        const sculpture = mini.mesh(
          g,
          new T.OctahedronGeometry(0.36),
          style.paint,
          x,
          1.02,
          -0.64,
        );
        motions.push(t => { sculpture.rotation.y = Math.sign(x) * t * .24 + seed; });
        solid(x, -0.64, 0.92, 0.92);
      }
    }
    if (index === 3) {
      table(-1.85, -1.25, 1.65, 0.8);
      computer(-2, -1.4);
      table(1.7, -1.25, 1.45, 0.9);
      frame(0, -2.56, hero, style.name ?? chapter.name, 2.2);
    }
    if (index === 4) {
      mini.box(g, 2.8, 1, 0.1, wood, 0, 1.48, -2.51);
      for (let i = 0; i < 6; i++) {
        const x = -0.91 + (i % 3) * 0.9,
          y = 1.25 + Math.floor(i / 3) * 0.45;
        mini.box(g, 0.67, 0.35, 0.03, cream, x, y, -2.44);
        mini.text(
          g,
          content.items?.[i]?.date || "Studio notes",
          x,
          y,
          -2.41,
          0.58,
          cream,
          ink,
        );
      }
      table(1.85, -0.85, 1.36, 0.62);
      computer(1.85, -0.94);
      shelf(-2.15, -2.2);
    }
    if (index === 5) {
      for (let i = 0; i < 6; i++)
        plant(i % 2 ? 2 : -2, -2 + Math.floor(i / 2) * 1.25);
      const butterfly = flowerButterfly(mini, seed);
      butterfly.root.position.set(-2, .95, .5);
      g.add(butterfly.root);
      motions.push(butterfly.animate);
      frame(0, -2.55, hero, "Milestone garden", 1.6);
    }
    if (index === 6) {
      for (const x of [-2, 2]) {
        seat(x, -1.25);
        seat(x, -0.45);
      }
      mini.cylinder(g, 0.56, 0.1, wood, 0, 0.52, -1.4, 16);
      mini.cylinder(g, 0.13, 0.48, ink, 0, 0.25, -1.4);
      solid(0, -1.4, 1.1, 1.1);
      frame(0, -2.56, hero, "Community house", 1.7);
    }
    if (index === 7) {
      table(-1.7, -1, 1.5, 0.65);
      computer(-1.7, -1.1);
      for (let i = 0; i < 8; i++) {
        let x = 1.32 + (i % 3) * 0.38,
          y = 0.58 + Math.floor(i / 3) * 0.36;
        mini.box(g, 0.36, 0.33, 0.3, style.paint, x, y, -2.38);
        mini.box(g, 0.21, 0.025, 0.02, ink, x, y + 0.04, -2.22);
      }
      frame(0, -2.55, hero, "Correspondence", 1.4);
    }
  }
  // Deep side window casings with mullions and the warm light of the waterfront.
  for (const side of [-1, 1])
    for (const z of [-1.56, 0.2]) {
      const casement = new T.Group();
      casement.position.set(side * 3.08, 1.78, z);
      casement.rotation.y = (-side * Math.PI) / 2;
      shell.add(casement);
      mini.box(casement, 1.23, 1.14, 0.09, wood);
      mini.box(casement, 1.09, 0.99, 0.06, "#8cc7c5", 0, 0, 0.08, false);
      mini.box(casement, 1.09, 0.31, 0.02, "#69a19c", 0, -0.28, 0.13, false);
      for (const x of [-0.48, 0, 0.48])
        mini.box(casement, 0.035, 1.0, 0.05, cream, x, 0, 0.15, false);
      mini.box(casement, 1.11, 0.045, 0.05, cream, 0, 0, 0.15, false);
      mini.box(casement, 1.36, 0.09, 0.24, cream, 0, -0.6, 0.08);
    }
  for (const x of [-2.46, 2.46]) {
    mini.box(g, 0.08, 0.28, 0.11, brass, x, 2.54, -2.59);
    const lamp = mini.mesh(
      g,
      new T.ConeGeometry(0.21, 0.21, 12),
      brass,
      x,
      2.43,
      -2.44,
    );
    mini.cylinder(g, 0.15, 0.035, "#fff6d3", lamp.position.x, 2.32, -2.44, 12);
  }
  plant(-2.71, 1.82);
  for (const [x, z, r] of [
    [-2.71, 1.82, 0.34],
    [2.58, 1.67, 0.52],
  ]) {
    mini.cylinder(g, r, 0.005, "#af926d", x, 0.035, z, 16);
  }
  const artifact = projectLandmark(mini, g, room.art);
  artifact.group.position.set(
    index === 3 ? 1.7 : 2.58,
    index === 3 ? 0.84 : 0.05,
    index === 3 ? -1.25 : 1.67,
  );
  artifact.group.scale.setScalar(0.66);
  if (index !== 3) solid(2.58, 1.67, 0.8, 0.8);
  const p = { x: 0, z: 1.48 };
  let walk: Position[] = [];
  const gait = new WalkerMotion();
  const canWalk = (x: number, z: number) =>
    Math.abs(x) < 2.96 &&
    z > -2.27 &&
    z < 2.92 &&
    (z < 2.5 || Math.abs(x) < 0.5) &&
    !blockers.some(
      (b) =>
        Math.abs(x - b.x) < b.w / 2 + 0.12 &&
        Math.abs(z - b.z) < b.d / 2 + 0.12,
    );
  return {
    scene,
    p,
    shell,
    artworks,
    canWalk,
    level,
    goto(x: number, z: number) {
      if (canWalk(x, z)) walk = findWalkPath(p, { x, z }, canWalk, 0.14);
    },
    move(dx: number, dz: number, dt: number, sprint: boolean) {
      let remaining = Infinity;
      if (dx || dz) walk = [];
      else if (walk.length) {
        const n = walk[0],
          l = Math.hypot(n.x - p.x, n.z - p.z);
        remaining = l;
        if (l < 0.035) {
          walk.shift();
          gait.reset();
        } else {
          dx = (n.x - p.x) / l;
          dz = (n.z - p.z) / l;
        }
      }
      const n = gait.move(
        p.x,
        p.z,
        dx,
        dz,
        sprint ? 3.45 : 2.05,
        dt,
        canWalk,
        remaining,
      );
      p.x = n.x;
      p.z = n.z;
      return n;
    },
    animate(t: number) {
      artifact.animate(t);
      for (const move of motions) move(t);
    },
    dispose() {
      g.traverse((o: any) => {
        o.geometry?.dispose();
        if (o.isLineSegments || o.material?.map) o.material?.dispose();
      });
      shell.traverse((o: any) => {
        o.geometry?.dispose();
        if (o.isLineSegments) o.material?.dispose();
      });
      mini.dispose();
    },
  };
}
