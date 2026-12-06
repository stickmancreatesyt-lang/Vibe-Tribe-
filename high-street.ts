import { studioArchitecture } from "./studio-architecture";
import { studioPrint } from "./studio-prints";
import { islandTheme } from "../island-theme";
import * as T from "three";
import { storeys } from "./district-layout";
import { Miniatures } from "./models";
import type { Finish } from "./surfaces";

export function streetStyle(
  art: number,
  index: number,
  design?: import("../room-design").RoomDesign,
) {
  const custom = design?.buildings.find((b) => b.slot === index);
  const t = islandTheme(art);
  const masonry = [
    t.primary,
    t.secondary,
    t.primary,
    t.roof,
    t.secondary,
    t.primary,
    t.roof,
    t.primary,
  ];
  const finishes: Finish[] = [
    "limestone",
    "wood",
    "plaster",
    "brick",
    "tile",
    "slate",
    "brick",
    "wood",
  ];
  return {
    art,
    facade: custom?.material ?? finishes[(art + index) % finishes.length],
    awning: design?.color ?? (index % 2 ? t.accent : t.primary),
    brick: custom?.color ?? design?.color ?? masonry[index % 8],
    trim: "#ffe7c0",
    paint:
      custom?.color ?? design?.color ?? (index % 3 ? t.primary : t.secondary),
    sign: t.accent,
    roof: t.roof,
    kind: custom?.kind,
    name: custom?.name,
    levels: storeys(art, index, design) - 1,
    index,
  };
}
type Style = ReturnType<typeof streetStyle>;

const facades = new WeakMap<Miniatures, Map<string, T.MeshBasicMaterial>>();
function windowBand(mini: Miniatures, color: string) {
  let cache = facades.get(mini);
  if (!cache) {
    cache = new Map();
    facades.set(mini, cache);
  }
  const previous = cache.get(color);
  if (previous) return previous;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  const rect = (x: number, y: number, w: number, h: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  };
  for (let i = 0; i < 3; i++) {
    const x = 69 + i * 160;
    rect(x, 34, 71, 113, "#5a514a");
    rect(x + 5, 39, 61, 102, "#fff1cf");
    rect(x + 11, 44, 49, 90, "#25434a");
    rect(x + 14, 48, 43, 38, "#7097a0");
    rect(x + 14, 94, 43, 35, "#42636a");
    rect(x + 13, 87, 45, 5, "#c6b8a4");
    rect(x - 7, 25, 85, 12, "#ffe9bc");
    rect(x - 6, 145, 83, 9, "#c5b69f");
    rect(x + 13, 45, 45, 8, color);
    // Paired reflections keep each window readable even at street scale.
    rect(x + 17, 51, 5, 30, "#a3c0bc");
    rect(x + 33, 51, 3, 17, "#91adad");
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  mini.textures.push(map);
  const mat = new T.MeshBasicMaterial({
    map,
    transparent: true,
    alphaTest: 0.45,
  });
  cache.set(color, mat);
  return mat;
}
function customRoof(
  mini: Miniatures,
  group: T.Group,
  style: Style,
  top: number,
) {
  if (style.kind === "clocktower") {
    mini.box(group, 0.76, 0.79, 0.71, style.paint, 0, top + 0.52, 0);
    const clock = mini.cylinder(
      group,
      0.22,
      0.035,
      "#fff4ce",
      0,
      top + 0.56,
      0.37,
      16,
    );
    clock.rotation.x = Math.PI / 2;
    mini.box(group, 0.025, 0.15, 0.03, "#334849", 0, top + 0.62, 0.398);
    mini.box(group, 0.12, 0.025, 0.03, "#334849", 0.05, top + 0.55, 0.399);
    mini.mesh(
      group,
      new T.ConeGeometry(0.63, 0.57, 4),
      style.roof,
      0,
      top + 1.17,
      0,
    ).rotation.y = Math.PI / 4;
  } else if (style.kind === "glasshouse") {
    mini.box(group, 1.44, 0.39, 1.12, "#9ed8c7", 0, top + 0.34, 0);
    mini.mesh(
      group,
      new T.ConeGeometry(0.85, 0.49, 4),
      "#6eafa5",
      0,
      top + 0.77,
      0,
    ).rotation.y = Math.PI / 4;
    for (const x of [-0.65, 0, 0.65])
      mini.box(group, 0.045, 0.4, 1.14, style.trim, x, top + 0.34, 0);
  } else if (style.kind === "townhouse") {
    for (const side of [-1, 1])
      mini.box(
        group,
        0.92,
        0.11,
        1.63,
        style.roof,
        side * 0.39,
        top + 0.39,
        0,
      ).rotation.z = -side * 0.45;
    mini.box(group, 0.22, 0.52, 0.24, style.brick, 0.46, top + 0.62, -0.41);
  }
}
// Eight recognizable rooflines repeat in the island's own materials and colours.
function roofProfile(
  m: Miniatures,
  parent: T.Group,
  style: Style,
  top: number,
) {
  if (style.kind) return;
  const roof = new T.Group();
  parent.add(roof);
  roof.position.y = top + 0.17;
  const { index, roof: color, trim, paint, sign } = style;
  if (index === 0 || index === 6) {
    const height = index === 0 ? 0.48 : 0.32;
    for (const side of [-1, 1]) {
      const eave = m.box(
        roof,
        1.22,
        0.085,
        1.94,
        color,
        side * 0.52,
        height * 0.5,
        0,
      );
      eave.rotation.z = -side * Math.atan2(height, 1.04);
      m.surfaces.apply(eave, "slate", 1.1);
    }
    m.box(roof, 0.12, 0.11, 2.05, trim, 0, height, 0);
    if (index === 6) m.box(roof, 0.43, 0.51, 0.39, paint, 0.64, 0.48, -0.52);
  } else if (index === 1 || index === 4) {
    const width = index === 1 ? 0.53 : 0.79;
    const base = m.box(roof, width, 0.49, width, paint, 0.46, 0.24, -0.28);
    m.surfaces.apply(base, style.facade, 1.1);
    const cap = m.mesh(
      roof,
      new T.ConeGeometry(width * 0.84, 0.38, 4),
      color,
      0.46,
      0.68,
      -0.28,
      true,
    );
    cap.rotation.y = Math.PI / 4;
    m.cylinder(roof, 0.024, 0.37, trim, 0.46, 0.98, -0.28, 8);
    m.box(roof, 0.22, 0.1, 0.028, sign, 0.55, 1.09, -0.28, false);
  } else if (index === 2 || index === 3) {
    for (let i = 0; i < 3; i++) {
      const light = m.box(
        roof,
        0.56,
        0.08,
        1.2,
        index === 2 ? "#a1c9ce" : color,
        -0.63 + i * 0.63,
        0.24,
        0,
      );
      light.rotation.z = 0.34;
      m.box(roof, 0.045, 0.24, 1.2, trim, -0.38 + i * 0.63, 0.13, 0);
    }
  } else if (index === 5) {
    const greenhouse = m.mesh(
      roof,
      new T.CylinderGeometry(0.52, 0.67, 0.55, 8),
      "#87bcb0",
      0,
      0.2,
      0,
    );
    greenhouse.scale.x = 1.5;
    m.mesh(roof, new T.ConeGeometry(0.69, 0.42, 8), paint, 0, 0.68, 0).scale.x =
      1.5;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      m.box(
        roof,
        0.05,
        0.56,
        0.045,
        trim,
        Math.sin(a) * 0.82,
        0.2,
        Math.cos(a) * 0.58,
        false,
      );
    }
  } else if (index === 7) {
    const drum = m.cylinder(roof, 0.56, 0.38, paint, 0, 0.19, 0, 12);
    m.surfaces.apply(drum, "limestone", 1.3);
    m.mesh(roof, new T.ConeGeometry(0.67, 0.47, 12), color, 0, 0.6, 0, true);
    m.ball(roof, 0.075, sign, 0, 0.87, 0);
  }
}

export function shopfront(
  mini: Miniatures,
  front: T.Group,
  crown: T.Group,
  style: Style,
  name: string,
  business: string,
) {
  const { brick, paint, trim, sign, levels, index } = style;
  const back = "#2c4146",
    glass = "#456771",
    sill = "#f8e4bf";
  // A recessed entry between glazed display bays. The entrance stays open.
  for (const x of [-0.76, 0.76]) {
    mini.box(front, 0.56, 1.14, 0.1, paint, x, 0.89, 0.98);
    mini.box(front, 0.49, 0.66, 0.09, back, x, 0.97, 1.045);
    mini.box(front, 0.405, 0.55, 0.035, glass, x, 1, 1.104, false);
    mini.box(front, 0.55, 0.055, 0.16, sill, x, 0.64, 1.08);
    mini.box(front, 0.035, 0.6, 0.035, trim, x, 1, 1.13, false);
  }
  studioArchitecture(mini, front, style.art, index);
  studioPrint(mini, front, style.art, index, 0.76, 0.975, 1.152, 0.365);
  for (const x of [-1.09, 1.09]) {
    mini.box(front, 0.12, 1.3, 0.2, trim, x, 0.94, 1.01);
    mini.box(front, 0.18, 0.2, 0.24, back, x, 0.39, 1.03);
  }
  mini.box(front, 2.31, 0.22, 0.18, sign, 0, 1.57, 1.06);
  mini.text(
    front,
    style.name?.toUpperCase() ?? (index === 0 ? business.toUpperCase() : name),
    0,
    1.58,
    1.16,
    1.96,
    sign,
    "#172f35",
  );
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.247,
      col = i % 2 ? "#fff5d8" : style.awning;
    mini.box(front, 0.248, 0.055, 0.51, col, x, 1.39, 1.2, false).rotation.x =
      0.22;
    mini.box(front, 0.248, 0.11, 0.055, col, x, 1.29, 1.445, false);
  }
  for (const side of [-1, 1]) {
    mini.box(front, 0.075, 0.27, 0.095, trim, side * 0.49, 1.14, 1.07);
    mini.box(front, 0.07, 0.06, 0.21, "#4a3d3a", side * 0.49, 1.26, 1.12);
    mini.box(front, 0.095, 0.14, 0.095, "#ffcd6a", side * 0.49, 1.15, 1.18);
  }
  // Upper floors have projecting lintels, deep window reveals and stepped roofs.
  for (let floor = 0; floor < levels; floor++) {
    const base = 1.7 + floor * 0.93;
    const setback =
      floor === levels - 1 && [1, 3, 6].includes(index) ? 0.13 : 0;
    const exterior = mini.box(
      crown,
      2.18 - setback * 2,
      0.93,
      1.96 - setback * 2,
      brick,
      0,
      base + 0.445,
      0,
      false,
    );
    mini.surfaces.apply(exterior, style.facade, 0.92);
    mini.box(
      crown,
      2.23 - setback * 2,
      0.055,
      2.01 - setback * 2,
      paint,
      0,
      base + 0.025,
      0,
    );
    for (const side of [0, 1, 2, 3]) {
      const face = new T.Group();
      face.rotation.y = side * Math.PI * 0.5;
      crown.add(face);
      const z = (side % 2 ? 1.09 : 0.98) - setback;
      const band = new T.Mesh(
        new T.PlaneGeometry(side % 2 ? 1.89 : 2.1, 0.93),
        windowBand(mini, paint),
      );
      band.position.set(0, base + 0.45, z + 0.01);
      face.add(band);
      if (side === 0)
        for (const x of [-0.65, 0, 0.65])
          mini.box(
            face,
            0.42,
            0.055,
            0.13,
            sill,
            x,
            base + 0.16,
            z + 0.045,
            false,
          );
      if (side === 0 && index % 3 === 1 && floor === 0) {
        mini.box(face, 1.65, 0.075, 0.32, trim, 0, base + 0.12, z + 0.16);
        for (let i = 0; i < 8; i++)
          mini.box(
            face,
            0.025,
            0.23,
            0.03,
            back,
            -0.7 + i * 0.2,
            base + 0.27,
            z + 0.29,
            false,
          );
        mini.box(
          face,
          1.58,
          0.035,
          0.04,
          back,
          0,
          base + 0.39,
          z + 0.29,
          false,
        );
      }
    }
  }
  const top = 1.7 + levels * 0.93;
  mini.box(crown, 2.33, 0.09, 2.1, trim, 0, top, 0);
  mini.box(crown, 2.2, 0.07, 1.96, back, 0, top + 0.08, 0);
  for (const x of [-1.05, 1.05])
    mini.box(crown, 0.09, 0.15, 1.95, brick, x, top + 0.15, 0);
  for (const z of [-0.94, 0.94])
    mini.box(crown, 2.1, 0.15, 0.09, brick, 0, top + 0.15, z);
  roofProfile(mini, crown, style, top);
  if (style.kind) customRoof(mini, crown, style, top);
  else if (index === 0) {
    mini.box(crown, 1.18, 0.26, 0.27, brick, 0, top + 0.22, 0.77);
    mini.box(crown, 1.28, 0.07, 0.34, trim, 0, top + 0.38, 0.77);
  } else if (index % 3 === 1) {
    mini.cylinder(crown, 0.27, 0.55, "#ba8065", -0.6, top + 0.47, -0.37, 10);
    mini.mesh(
      crown,
      new T.ConeGeometry(0.33, 0.18, 10),
      back,
      -0.6,
      top + 0.83,
      -0.37,
    );
  } else if (![2, 3, 5].includes(index)) {
    mini.box(crown, 0.54, 0.22, 0.42, "#92a59c", -0.6, top + 0.22, -0.42);
    for (let i = 0; i < 5; i++)
      mini.box(
        crown,
        0.37,
        0.016,
        0.026,
        back,
        -0.6,
        top + 0.34,
        -0.55 + i * 0.06,
        false,
      );
  }
  return top + 0.18;
}

// Distant streets keep the same storey heights and colours in a single painted facade.
const districtFacades = new WeakMap<
  Miniatures,
  Map<string, T.MeshLambertMaterial>
>();
export function overviewShop(mini: Miniatures, parent: T.Group, style: Style) {
  let cache = districtFacades.get(mini);
  if (!cache) {
    cache = new Map();
    districtFacades.set(mini, cache);
  }
  const key = [
    style.brick,
    style.paint,
    style.sign,
    style.levels,
    style.facade,
  ].join("/");
  let material = cache.get(key);
  if (!material) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    const rect = (
      x: number,
      y: number,
      w: number,
      h: number,
      color: string,
    ) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    const h = 1.7 + 0.93 * style.levels,
      floor = (0.93 / h) * 256;
    rect(0, 0, 128, 256, style.brick);
    const spacing = style.facade === "wood" ? 5 : 9;
    for (let y = 0; y < 256; y += spacing) {
      rect(0, y, 128, 1, "rgba(42,35,40,.33)");
      if (style.facade !== "wood")
        for (let x = ((y / spacing) % 2) * 12; x < 128; x += 25)
          rect(x, y, 1, spacing, "rgba(42,35,40,.24)");
    }
    for (let j = 0; j < style.levels; j++) {
      const top = j * floor;
      rect(0, top, 128, 2, style.trim);
      for (const x of [13, 55, 97]) {
        rect(x - 2, top + floor * 0.12, 24, floor * 0.64, style.trim);
        rect(x, top + floor * 0.16, 20, floor * 0.56, "#486979");
        rect(x, top + floor * 0.4, 20, 2, style.trim);
        rect(x + 9, top + floor * 0.16, 2, floor * 0.56, style.trim);
        rect(x - 4, top + floor * 0.76, 28, 3, "#f5dfba");
      }
    }
    const ground = style.levels * floor;
    rect(0, ground, 128, 256 - ground, style.paint);
    for (const x of [9, 54, 90])
      rect(x, ground + 13, 26, 256 - ground - 20, "#33565d");
    rect(0, ground + 2, 128, 10, style.sign);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    mini.textures.push(texture);
    material = new T.MeshLambertMaterial({ map: texture });
    cache.set(key, material);
  }
  const top = 1.7 + style.levels * 0.93;
  const body = new T.Mesh(new T.BoxGeometry(2.22, top - 0.2, 1.97), material);
  body.position.y = (top + 0.2) / 2;
  parent.add(body);
  mini.box(parent, 2.32, 0.11, 2.08, style.trim, 0, top, 0, false);
  mini.box(parent, 2.16, 0.08, 1.92, style.roof, 0, top + 0.09, 0, false);
  roofProfile(mini, parent, style, top);
  if (style.kind) customRoof(mini, parent, style, top);
  else
    mini.box(
      parent,
      0.55,
      0.23,
      0.38,
      style.paint,
      -0.49,
      top + 0.21,
      -0.38,
      false,
    );
  for (let i = 0; i < 7; i++)
    mini.box(
      parent,
      0.31,
      0.08,
      0.43,
      i % 2 ? style.trim : style.awning,
      (i - 3) * 0.31,
      1.42,
      1.13,
      false,
    ).rotation.x = 0.19;
  return top + 0.15;
}
