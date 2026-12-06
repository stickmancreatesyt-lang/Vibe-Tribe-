import { z } from "zod";

export const buildingKinds = ["townhouse", "glasshouse", "clocktower"] as const;
export const boatKinds = ["skiff", "sailboat", "cabin cruiser"] as const;
export const gardenProps = ["flower beds", "benches", "pennants"] as const;
const paint = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Choose a six-digit hex colour");
export const roomDesignSchema = z.object({
  layout: z.literal("placed").optional(),
  color: paint,
  buildings: z
    .array(
      z.object({
        slot: z.number().int().min(0).max(7),
        name: z.string().trim().min(1).max(32),
        kind: z.enum(buildingKinds),
        floors: z.number().int().min(1).max(5),
        color: paint,
        description: z.string().trim().max(1200).optional(),
        material: z.enum(["brick", "wood", "limestone", "plaster"]).optional(),
      }),
    )
    .max(8)
    .refine(
      (items) => new Set(items.map((b) => b.slot)).size === items.length,
      "Choose a different plot for each building",
    ),
  boat: z.object({ kind: z.enum(boatKinds), color: paint }),
  props: z
    .array(z.enum(gardenProps))
    .max(3)
    .refine(
      (items) => new Set(items).size === items.length,
      "Choose each decoration once",
    ),
});
export type RoomDesign = z.infer<typeof roomDesignSchema>;
export const starterDesign = (color: string): RoomDesign => ({
  layout: "placed",
  color,
  buildings: [],
  boat: { kind: "skiff", color: "#d78552" },
  props: [],
});
