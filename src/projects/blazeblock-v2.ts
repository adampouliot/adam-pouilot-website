import type { Model } from "@/print/types";

/*
 * BlazeBlock V2: everything in one enclosure. The home page takes it apart, so it has no
 * walkthrough. scripts/models/blazeblock-v2.json merges the imported Arduino and regulator models into single parts.
 */

const SCREWS = [
  "M3 x 8 Screw head",
  "M3 x 8 Screw head 2",
  "M3 x 8 Screw head 3",
  "M3 x 8 Screw head 4",
  "M3 x 8 Screw head 5",
];

export const blazeblockV2: Model = {
  slug: "blazeblock-v2",
  modelUrl: "/models/blazeblock-v2.glb",
  axes: [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ],
};

/** Names for its parts. */
export const PARTS: Record<string, string> = {
  "Part 162": "Base",
  "Part 163": "Lid",
  SOLID: "Flame sensor",
  Lens: "Lens",
  AL60SP: "Buzzer",
  Led_RGB_Rouge: "RGB LED",
  ...Object.fromEntries(SCREWS.map((s) => [s, "M3 × 8 screw"])),
};
