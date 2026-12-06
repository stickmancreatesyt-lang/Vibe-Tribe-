import { companyOrigins } from "./company-origins";
import { profiles } from "./portfolios";
export type Point = [number, number];
export const plaza: Point[] = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, -1],
];
export const directions: Point[] = [
  [1, 0],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [0, -1],
  [1, -1],
];
// A compact honeycomb, with the four plaza coordinates reserved as one courtyard.
export const xy = ([q, r]: Point) => [-q * 196, (r + q / 2) * 170] as Point;
export const townSquare = {
  pos: [0.5, 0] as Point,
  id: "tribe-center",
  name: "Vibe Tribe",
  art: 0,
  park: true,
  landmark: true,
};
export const spriteFrame = (r: { landmark?: boolean; image?: string }) =>
  r.landmark
    ? { width: 432, height: 335, bottom: 166, label: 111 }
    : {
        width: 232,
        height: r.image ? 232 : 182,
        bottom: r.image ? 83 : 62,
        label: 48,
      };
export const mapRise = (r: {score?: number; base?: number}) =>
  (height(r.score ?? r.base ?? 0) - 1) * 24;
export function worldBounds(
  tiles: { pos: Point; landmark?: boolean; image?: string; score?: number; base?: number }[],
) {
  const rects = tiles.map((r) => {
    const [x, y] = xy(r.pos),
      f = spriteFrame(r);
    return [
      x - f.width / 2,
      y + f.bottom - f.height - mapRise(r),
      x + f.width / 2,
      y + f.bottom + 8,
    ];
  });
  return [
    Math.min(...rects.map((r) => r[0])),
    Math.min(...rects.map((r) => r[1])),
    Math.max(...rects.map((r) => r[2])),
    Math.max(...rects.map((r) => r[3])),
  ];
}
export const height = (votes: number) =>
  Math.max(1, 1 + Math.floor(votes / 10));
export function edges(positions: Point[]) {
  const occupied = new Set(positions.map(String)),
    free = new Map<string, Point>();
  for (const [q, r] of positions)
    for (const [a, b] of directions) {
      const p: Point = [q + a, r + b];
      if (!occupied.has(String(p))) free.set(String(p), p);
    }
  return [...free.values()].sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
}
export function route(points: Point[], from: Point, to: Point) {
  const paths = new Map([[String(from), [from]]]),
    allowed = new Set(points.map(String));
  for (const path of paths.values()) {
    const [q, r] = path.at(-1)!;
    if (String([q, r]) === String(to)) return path;
    for (const [a, b] of directions) {
      const p: Point = [q + a, r + b];
      if (allowed.has(String(p)) && !paths.has(String(p)))
        paths.set(String(p), [...path, p]);
    }
  }
  return [];
}
export const seeds = [
  [
    "TOMMYYIPXYZ",
    "youtube.com/@TOMMYYIPXYZ",
    "Creator studio",
    "Watch a build",
    "See Tommy turn a first prompt into a working app, including the fixes along the way.",
    2,
    0,
  ],
  [
    "breezedeploy",
    "breezedeploy.dev",
    "Developer tools",
    "Deploy an app",
    "Take a project from your laptop to a live website with a chat command.",
    2,
    -2,
  ],
  [
    "CoLateral",
    "colateralai.com",
    "AI tools",
    "Explore the tools",
    "Nic builds a shared workspace for AI tools with viewers at the workbench.",
    2,
    -1,
  ],
  [
    "VITAL",
    "vital-web-sigma.vercel.app",
    "Wellness",
    "Try VITAL",
    "Bring workouts, food and water tracking into one daily routine.",
    0,
    -1,
  ],
  [
    "DollarVibeClub",
    "dollarvibeclub.com",
    "Community",
    "Meet the club",
    "A virtual town square for builders to meet, share projects and launch together.",
    -1,
    1,
  ],
  [
    "B2G Pomodoro",
    "b2gpomodoro.me",
    "Focus",
    "Start a timer",
    "Settle into painted scenery for a focused work session.",
    0,
    2,
  ],
  [
    "NovaFront",
    "novafront.cc",
    "Design",
    "Explore portfolios",
    "Give freelance work a home and turn portfolio visits into bookings.",
    -1,
    0,
  ],
  [
    "Hey Quad",
    "heyquad.com",
    "AI tools",
    "Meet Quad",
    "A business phone with an AI receptionist that answers while you work.",
    -1,
    2,
  ],
  [
    "YipLabs.be",
    "yiplabs.be",
    "Web development",
    "Visit the studio",
    "Hunter builds custom WordPress sites for businesses.",
    1,
    1,
  ],
  [
    "Vestige",
    "learnvestige.app",
    "Culture",
    "Discover a story",
    "Read or listen to stories of history and myth.",
    1,
    -2,
  ],
] as const;
export function seedRooms() {
  return seeds.map(([name, url, category, cta, story, q, r], i) => ({
    id: name.toLowerCase().replace(".", "-"),
    name,
    url: "https://" + url,
    category,
    cta,
    story,
    country: companyOrigins[name.toLowerCase().replace(".", "-")]?.country ?? "",
    pos: [q, r],
    art: i + 1,
    x: 0.5,
    y: 0.72,
    owner: "seed",
    published: 1700000000000 + i,
    base: i === 0 ? 9 : 0,
    founder:
      ["Tommy", "", "Nic Vandewetering", "", "", "", "", "", "Hunter"][i] || "",
    metric:
      i === 0
        ? "305K subscribers · 3 Dec 2026"
        : i === 2
          ? "10 licenses sold · 3 Dec 2026"
          : "",
    price: i === 2 ? "CA$139 once" : "",
    work: [{ name: cta, url: "https://" + url }],
    contact: "https://" + url,
    ...(profiles[i + 1]
      ? {
          founder: profiles[i + 1].founder,
          audience: profiles[i + 1].audience,
          problem: profiles[i + 1].problem,
          price: profiles[i + 1].price,
          metric: "",
        }
      : {}),
  }));
}
const countryCatalogueVersion = 2;

// Apply catalogue corrections to old live and rehearsal cities without moving edited plots.
export function migrateSeedRooms(s: any) {
  const placeStudios = (s.layoutVersion ?? 0) < 2;
  const updateCountries = (s.countryVersion ?? 0) < countryCatalogueVersion;
  if (!placeStudios && !updateCountries) return;
  const catalogue = new Map(seedRooms().map((room) => [room.id, room]));
  for (const room of s.rooms) {
    const seed = room.owner === "seed" && catalogue.get(room.id);
    if (!seed) continue;
    if (placeStudios) room.pos = seed.pos;
    if (updateCountries) room.country = seed.country;
  }
  if (placeStudios) s.layoutVersion = 2;
  if (updateCountries) s.countryVersion = countryCatalogueVersion;
}
export const interests: Record<string, number[]> = {
  "Building with AI": [1, 3, 8],
  "Starting a business": [3, 7, 2],
  "Creative tools": [7, 9, 3],
  "Health and focus": [4, 6, 10],
};
export const template = {
  version: 1,
  size: 1024,
  format: "Transparent PNG, maximum 5 MiB",
  light:
    "Upper left, daylight. Hand-inked open-air studio on a floating hexagonal island. Use cream edging, a visible rocky underside and one bright accent. View from above at 35 degrees.",
  footprint: [
    [12, 644],
    [262, 338],
    [762, 338],
    [1012, 644],
    [762, 950],
    [262, 950],
  ],
  instructions:
    "Fit the floor to the outline. Keep trees, signs and furniture inside the sides. Leave transparent margins. Place a visible computer screen near the front. Set x,y to its center as fractions of the full image from the upper left.",
  customization: {
    description:
      "Set design.layout to 'placed' to build from empty plots. Place one to eight buildings on distinct slots 0–7 before submission. Move a building by changing its slot. Each can have a name, kind, 1–5 floors, colour, facade material and a visitor-facing description. Omitting layout keeps the furnished neighbourhood.",
    buildingKinds: ["townhouse", "glasshouse", "clocktower"],
    facadeMaterials: ["brick", "wood", "limestone", "plaster"],
    boatKinds: ["skiff", "sailboat", "cabin cruiser"],
    decorations: ["flower beds", "benches", "pennants"],
    example: {
      layout: "placed",
      color: "#55877c",
      buildings: [
        {
          slot: 0,
          name: "Fern House",
          description: "Step inside our greenhouse to see how we grow our inks.",
          material: "limestone",
          kind: "glasshouse",
          floors: 3,
          color: "#679c80",
        },
      ],
      boat: { kind: "sailboat", color: "#df9972" },
      props: ["flower beds"],
    },
  },
  fields:
    "name, category, founder, country, story, audience, problem, price, metric (include date), url, cta, contact, work [{name,url}], updates, x, y. Use art 1–10 for a furnished base, or upload png (base64).",
  example: {
    name: "Fern Studio",
    category: "Design",
    story: "An independent illustration studio.",
    url: "https://example.org",
    cta: "Explore work",
    art: 7,
    x: 0.5,
    y: 0.72,
  },
};
export const blank = () => ({
  id: "",
  name: "",
  story: "",
  category: "",
  country: "",
  url: "",
  cta: "Visit website",
  art: 7,
  x: 0.5,
  y: 0.72,
  work: [],
});
