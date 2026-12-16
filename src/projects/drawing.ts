import type { Vec3 } from "@/components/model/types";
import { APARTMENTS } from "./college-park";

/*
 * The home page is one drawing, to scale: College Park, the IDEA Factory where
 * it stands on that map, and the hardware on the ground beside it. Scrolling
 * moves the camera from stop to stop, from 2 km across down to 13 cm.
 *
 * Metres; x east, y up, z south, origin at the IDEA Factory's.
 */

export type StopId =
  "top" | "kato" | "startup-shell" | "rockets" | "blazeblock" | "airbrake" | "contact";

export type Stop = {
  id: StopId;
  /** Point in the middle of the picture. */
  target: Vec3;
  /** Width and height that have to fit in the picture. */
  fit: [number, number];
  /** Camera direction in radians: turn about the vertical, then tilt down. */
  yaw: number;
  pitch: number;
};

export type DrawnObject = {
  slug: string;
  /** Metres per model unit. */
  unit: number;
  /** Where its origin goes; `grounded` objects stand on this point instead. */
  at: Vec3;
  grounded?: boolean;
  /** Extra turn, Euler XYZ. Rockets are modelled lying down, so they stand up with UPRIGHT. */
  turn?: Vec3;
  /**
   * Picture heights (metres, on a wide screen) between which it is drawn, smallest first: gone,
   * fully drawn, fully drawn, gone. Things come in as you get close enough to
   * make them out and go once they are too big to see whole.
   */
  shown: [number, number, number, number];
  /** Parts drawn in green at a stop, because they are what its text is about. */
  green?: Partial<Record<StopId, string[] | "*">>;
  /** At these stops, parts outside `green` are dimmed. */
  ghostAt?: StopId[];
  /** A part that gives way to another object once that one is drawn. */
  replaced?: { part: string; by: string };
  /** Name pinned above it, and the stops that show it. */
  label?: { text: string; stops: StopId[] };
};

const FOREVER = 1e9;
const UPRIGHT: Vec3 = [0, 0, Math.PI / 2];

/** The map's own coordinates (x east, y north) to the drawing's. */
const onMap = (x: number, y: number, up = 0): Vec3 => [x - 459.3, up, -(y - 84.5)];

/** Where the hardware stands: a line on the ground off the building's corner, square to the camera. */
const LINE: Vec3 = [38, 0, 24];
const LINE_YAW = -0.6;
const onLine = (across: number, up: number, toward: number): Vec3 => {
  const [c, s] = [Math.cos(-LINE_YAW), Math.sin(-LINE_YAW)];
  return [LINE[0] + c * across + s * toward, LINE[1] + up, LINE[2] - s * across + c * toward];
};

const ROCKET: DrawnObject["shown"] = [0.9, 1.8, 14, 34];
const IN_HAND: DrawnObject["shown"] = [0.16, 0.26, 4, 8];

/** In the order they load. */
export const objects: DrawnObject[] = [
  {
    slug: "college-park",
    unit: 1,
    at: onMap(0, 0),
    shown: [62, 170, FOREVER, FOREVER],
    green: { top: APARTMENTS, kato: APARTMENTS, contact: APARTMENTS },
    replaced: { part: "E.A. Fernandez IDEA Factory", by: "idea-factory" },
  },
  {
    slug: "idea-factory",
    unit: 1,
    at: [0, 0, 0],
    shown: [5, 16, 260, 600],
    green: { "startup-shell": ["Startup Shell"] },
    label: { text: "IDEA Factory", stops: ["startup-shell"] },
  },
  {
    slug: "l1-rocket",
    unit: 0.001,
    at: onLine(0.38, 0, 0),
    grounded: true,
    turn: UPRIGHT,
    shown: ROCKET,
    green: { rockets: "*" },
    label: { text: "L1", stops: ["rockets"] },
  },
  {
    slug: "l2-rocket",
    unit: 0.001,
    at: onLine(-0.42, 0, 0),
    grounded: true,
    turn: UPRIGHT,
    shown: ROCKET,
    label: { text: "Onyx II", stops: ["rockets"] },
  },
  {
    slug: "tarc-2022",
    unit: 0.001,
    at: onLine(-0.84, 0, 0),
    grounded: true,
    turn: UPRIGHT,
    shown: ROCKET,
    label: { text: "TARC 2022", stops: ["rockets"] },
  },
  {
    slug: "tarc-2023",
    unit: 0.001,
    at: onLine(0, 0, 0),
    grounded: true,
    turn: UPRIGHT,
    shown: [0, 0, 14, 34],
    green: { airbrake: ["Flap 1", "Flap 2", "Flap 3", "Centre gear"] },
    ghostAt: ["airbrake"],
    label: { text: "TARC 2023", stops: ["rockets"] },
  },
  {
    slug: "blazeblock-v2",
    unit: 0.001,
    at: onLine(-0.07, 0, 0.6),
    grounded: true,
    turn: [Math.PI / 2, 0, 0],
    shown: IN_HAND,
    green: { blazeblock: "*" },
    label: { text: "BlazeBlock", stops: ["blazeblock"] },
  },
  {
    slug: "blazeblock",
    unit: 0.001,
    at: onLine(0.11, 0, 0.56),
    grounded: true,
    turn: [Math.PI / 2, 0, 0],
    shown: IN_HAND,
    label: { text: "First prototype", stops: ["blazeblock"] },
  },
  {
    slug: "turbofan",
    unit: 0.001,
    at: onLine(-0.23, 0, 0.62),
    grounded: true,
    shown: IN_HAND,
    label: { text: "Turbofan", stops: ["blazeblock"] },
  },
  {
    slug: "blazeblock-site",
    unit: 0.001,
    at: onLine(0.95, 0, 0),
    grounded: true,
    shown: ROCKET,
    label: { text: "BlazeBlock stand", stops: ["rockets"] },
  },
];

export const stops: Stop[] = [
  { id: "top", target: onMap(430, -150), fit: [1900, 1700], yaw: -0.35, pitch: 0.85 },
  { id: "kato", target: onMap(900, 360, 10), fit: [640, 520], yaw: -0.5, pitch: 0.6 },
  { id: "startup-shell", target: [-4, 11, 0], fit: [74, 46], yaw: -0.75, pitch: 0.32 },
  { id: "rockets", target: onLine(0.12, 1.22, 0), fit: [2.1, 2.9], yaw: LINE_YAW, pitch: 0.12 },
  {
    id: "blazeblock",
    target: onLine(-0.05, 0.05, 0.6),
    fit: [0.5, 0.3],
    yaw: LINE_YAW + 0.3,
    pitch: 0.38,
  },
  {
    id: "airbrake",
    target: onLine(0, 0.512, 0),
    fit: [0.13, 0.12],
    yaw: LINE_YAW + 0.5,
    pitch: 0.5,
  },
  { id: "contact", target: onMap(430, -150), fit: [2300, 2000], yaw: -0.35, pitch: 0.85 },
];

/** The stop on the home page a project's walkthrough goes back to. */
export function stopFor(slug: string): StopId {
  if (slug === "college-park") return "kato";
  if (slug === "idea-factory") return "startup-shell";
  if (slug === "abs") return "airbrake";
  if (slug.startsWith("blazeblock") || slug === "turbofan") return "blazeblock";
  return "rockets";
}
