/**
 * Parts the viewer adds to the Fusion export: machine screws, the payload
 * shoulder from OpenRocket, a mirrored U-bolt for the lower bulkhead, and a
 * concept payload. Plain data only (no three.js), in the CAD's own frame:
 * millimetres, z along the rocket (nose up), z = 0 at the lower bulkhead.
 *
 * Screw positions follow the holes in the CAD where there are any (av bay
 * to upper section, camera sled, tailcone retainer). The payload section and
 * nose cone have no holes in the CAD, so those use the same 45° pattern.
 */

export type V = [number, number, number];

export type ScrewSpec = {
  name: string;
  /** Underside of the head. */
  at: V;
  /** Direction the shank points (into the part). */
  dir: V;
  d: number;
  len: number;
  head: number;
  headH: number;
};

export type ShapeSpec =
  | { name: string; kind: "box"; size: V; center: V }
  | { name: string; kind: "cyl"; r: number; from: V; to: V }
  | { name: string; kind: "tube"; rIn: number; rOut: number; z0: number; z1: number };

const AIRFRAME_R = 51; // 4 in Blue Tube outer radius
const DIAGONALS = [45, 135, 225, 315];

function radial(
  prefix: string,
  zs: number[],
  size: Omit<ScrewSpec, "name" | "at" | "dir">,
): ScrewSpec[] {
  const out: ScrewSpec[] = [];
  let n = 1;
  for (const z of zs)
    for (const deg of DIAGONALS) {
      const a = (deg * Math.PI) / 180;
      const c = Math.cos(a);
      const s = Math.sin(a);
      out.push({
        name: `${prefix} ${n++}`,
        at: [AIRFRAME_R * c, AIRFRAME_R * s, z],
        dir: [-c, -s, 0],
        ...size,
      });
    }
  return out;
}

const AIRFRAME_SCREW = { d: 4, len: 9, head: 7.5, headH: 2.4 };

/* ---------- machine screws ---------- */

/** Electronics bay to upper section, through the four holes in both tubes. */
export const BAY_SCREWS = radial("Bay screw", [195.2], AIRFRAME_SCREW);

/** Upper section and payload section into the payload shoulder. */
export const SHOULDER_SCREWS = radial("Shoulder screw", [873, 973], AIRFRAME_SCREW);

/** Payload section into the nose cone shoulder. */
export const NOSE_SCREWS = radial("Nose screw", [1300], AIRFRAME_SCREW);

/** Payload section into the two payload bulkheads. */
export const PAYLOAD_SCREWS = radial("Payload screw", [1035.2, 1257.2], AIRFRAME_SCREW);

/** Camera sled down into the bulkhead spacer, through its counterbored holes. */
export const SLED_SCREWS: ScrewSpec[] = [
  [18.7, 26],
  [-18.7, 26],
  [18.7, -26],
  [-18.7, -26],
].map(([x, y], i) => ({
  name: `Sled screw ${i + 1}`,
  at: [x, y, 14.5],
  dir: [0, 0, -1],
  d: 3,
  len: 10,
  head: 5.5,
  headH: 2.8,
}));

/** RRC3 altimeter to the sled. */
export const RRC3_SCREWS: ScrewSpec[] = [
  [9, 85],
  [-9, 85],
  [9, 175],
  [-9, 175],
].map(([y, z], i) => ({
  name: `RRC3 screw ${i + 1}`,
  at: [-3, y, z],
  dir: [1, 0, 0],
  d: 3,
  len: 8,
  head: 5.5,
  headH: 2,
}));

/** Tailcone retainer to the aft centering ring, through its three holes. */
export const RETAINER_SCREWS: ScrewSpec[] = [0, 120, 240].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  return {
    name: `Retainer screw ${i + 1}`,
    at: [26.7 * Math.cos(a), 26.7 * Math.sin(a), -691],
    dir: [0, 0, 1],
    d: 3,
    len: 10,
    head: 5.5,
    headH: 2,
  };
});

/* ---------- concept payload: atmospheric sensing unit ---------- */

const PCB_X = 5.5; // sensor board sits on 4 mm standoffs off the payload plate

export const PAYLOAD_BOARD_SCREWS: ScrewSpec[] = [
  [18, 1157],
  [-18, 1157],
  [18, 1213],
  [-18, 1213],
].map(([y, z], i) => ({
  name: `Board screw ${i + 1}`,
  at: [PCB_X + 1.6, y, z],
  dir: [-1, 0, 0],
  d: 2.5,
  len: 9,
  head: 4.5,
  headH: 1.8,
}));

export const PAYLOAD_SHAPES: ShapeSpec[] = [
  {
    name: "Payload bulkhead (lower)",
    kind: "cyl",
    r: 49.3,
    from: [0, 0, 1032],
    to: [0, 0, 1038.4],
  },
  {
    name: "Payload bulkhead (upper)",
    kind: "cyl",
    r: 49.3,
    from: [0, 0, 1254],
    to: [0, 0, 1260.4],
  },
  { name: "Payload rod 1", kind: "cyl", r: 3.2, from: [-30, 28, 1026], to: [-30, 28, 1266] },
  { name: "Payload rod 2", kind: "cyl", r: 3.2, from: [-30, -28, 1026], to: [-30, -28, 1266] },
  { name: "Payload plate", kind: "box", size: [3, 60, 215], center: [0, 0, 1146.2] },
  { name: "Particulate sensor", kind: "box", size: [21, 38, 50], center: [13.5, 0, 1085] },
  { name: "Air intake", kind: "cyl", r: 3.5, from: [24, 0, 1095], to: [54, 0, 1095] },
  { name: "Intake flange", kind: "cyl", r: 7, from: [51, 0, 1095], to: [52.8, 0, 1095] },
  { name: "Sensor board", kind: "box", size: [1.6, 44, 70], center: [PCB_X + 0.8, 0, 1185] },
  {
    name: "Environmental sensor",
    kind: "box",
    size: [2.5, 13, 16],
    center: [PCB_X + 2.85, 9, 1203],
  },
  { name: "Flight computer", kind: "box", size: [2.5, 16, 32], center: [PCB_X + 2.85, -8, 1178] },
  { name: "Payload battery", kind: "box", size: [18, 34, 55], center: [-10.5, 0, 1150] },
];

/* ---------- airframe ---------- */

/**
 * Payload shoulder: the 8 in Blue Tube coupler from the OpenRocket design
 * (outer radius 49.4 mm, wall 1.75 mm), half in the upper section and half in
 * the payload section.
 */
export const SHOULDER: ShapeSpec = {
  name: "Payload shoulder",
  kind: "tube",
  rIn: 47.65,
  rOut: 49.4,
  z0: 821.5,
  z1: 1024.7,
};

/** Second U-bolt on the lower bulkhead: the upper one mirrored across the bay. */
export const BAY_MIRROR_Z = 203.2; // z' = 203.2 - z maps the upper bulkhead's top face onto the lower's bottom face
export const MIRRORED: { from: string; name: string }[] = [
  { from: "U-bolt", name: "Lower U-bolt" },
  { from: "U-bolt nut", name: "Lower U-bolt nut" },
  { from: "U-bolt nut (1)", name: "Lower U-bolt nut 2" },
];

export const ALL_SCREWS = [
  ...BAY_SCREWS,
  ...SHOULDER_SCREWS,
  ...NOSE_SCREWS,
  ...PAYLOAD_SCREWS,
  ...SLED_SCREWS,
  ...RRC3_SCREWS,
  ...RETAINER_SCREWS,
  ...PAYLOAD_BOARD_SCREWS,
];
export const ALL_SHAPES = [...PAYLOAD_SHAPES, SHOULDER];

/** CAD frame to viewer frame (x along the rocket, y up, z toward the viewer); matches l2Rocket.axes. */
export const toView = (v: V): V => [v[2], -v[1], v[0]];
