export const ISLAND_SCALE = 3.4;
export const ISLAND_RADIUS = 2.27 * ISLAND_SCALE;
export const districtBuildings = [
  {
    key: "welcome",
    name: "Welcome House",
    short: "WELCOME",
    x: -2.18,
    z: 4.842,
    color: "#eb9875",
    roof: "gable",
  },
  {
    key: "founder",
    name: "Founder’s Studio",
    short: "THE MAKER",
    x: 2.18,
    z: 4.842,
    color: "#eab958",
    roof: "flat",
  },
  {
    key: "work",
    name: "Work Gallery",
    short: "GALLERY",
    x: 5.11,
    z: 1.527,
    color: "#8ca6db",
    roof: "saw",
  },
  {
    key: "product",
    name: "Product Lab",
    short: "PRODUCT LAB",
    x: 5.11,
    z: -1.527,
    color: "#75c5b9",
    roof: "flat",
  },
  {
    key: "news",
    name: "Newsroom",
    short: "NEWSROOM",
    x: 2.18,
    z: -4.842,
    color: "#e9a1b4",
    roof: "gable",
  },
  {
    key: "milestones",
    name: "Milestone Garden",
    short: "MILESTONES",
    x: -2.18,
    z: -4.842,
    color: "#a6c778",
    roof: "glass",
  },
  {
    key: "community",
    name: "Community House",
    short: "COMMUNITY",
    x: -5.11,
    z: -1.527,
    color: "#b6a1dd",
    roof: "gable",
  },
  {
    key: "contact",
    name: "Contact Pavilion",
    short: "SAY HELLO",
    x: -5.11,
    z: 1.527,
    color: "#75b8c9",
    roof: "round",
  },
] as const;
export type ChapterKey = (typeof districtBuildings)[number]["key"];
const plots = districtBuildings.map((b, slot) => ({ ...b, slot }));
export function islandPlots(design?: import("../room-design").RoomDesign) {
  return design?.layout === "placed"
    ? plots.filter(p => design.buildings.some(b => b.slot === p.slot))
    : plots;
}
export function buildingAngle(b: { x: number; z: number }) {
  return Math.atan2(-b.x, -b.z);
}
export function buildingLocal(
  x: number,
  z: number,
  b: { x: number; z: number },
) {
  const a = buildingAngle(b),
    dx = x - b.x,
    dz = z - b.z;
  return {
    x: dx * Math.cos(a) - dz * Math.sin(a),
    z: dx * Math.sin(a) + dz * Math.cos(a),
  };
}
export function buildingPoint(index: number, x = 0, z = 0) {
  const b = districtBuildings[index],
    a = buildingAngle(b);
  return {
    x: b.x + x * Math.cos(a) + z * Math.sin(a),
    z: b.z - x * Math.sin(a) + z * Math.cos(a),
  };
}
export function insideBuilding(x: number, z: number, buildings: readonly { x: number; z: number; slot?: number }[] = plots) {
  const index = buildings.findIndex((b) => {
    const p = buildingLocal(x, z, b);
    return Math.abs(p.x) < 1.02 && Math.abs(p.z) < 0.87;
  });
  return buildings[index]?.slot ?? index;
}

export const upperFloorNames = [
  "Ground floor",
  "Reading room",
  "Project workshop",
  "Archive",
  "Winter garden",
];

export function storeys(
  art: number,
  chapter: number,
  design?: import("../room-design").RoomDesign,
) {
  const custom = design?.buildings.find((b) => b.slot === chapter);
  if (custom) return custom.floors;
  return 2 + ((chapter * 3 + Math.max(0, art || 0)) % 4);
}

export function buildingName(
  room: { design?: import("../room-design").RoomDesign },
  index: number,
) {
  return (
    room.design?.buildings.find((b) => b.slot === index)?.name ??
    districtBuildings[index].name
  );
}
