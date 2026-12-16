/**
 * Shapes of the 3D project walkthroughs. Each project is a CAD model split
 * into named parts plus chapters that pull some of those parts apart.
 *
 * Offsets are millimetres in the viewer's frame: x runs along the model's
 * long axis (to the right), y is up, z points toward the viewer.
 */

export type Vec3 = [number, number, number];

export type ChapterItem = {
  label: string;
  spec: string;
  parts: string[];
};

export type Chapter = {
  id: string;
  nav: string;
  title: string;
  body: string;
  specs?: [string, string][];
  items: ChapterItem[];
  /** Parts drawn bright in this chapter; every other part is dimmed. "*" means all. */
  focus: string[] | "*";
  /** Parts the camera fits to, when not every focused part (a map's core rather than its outskirts). */
  frame?: string[];
  offsets: Record<string, Vec3>;
  /**
   * Push every focused part without an offset away from the middle of the
   * focused parts by this multiple of its distance from it (an automatic
   * exploded view). A Vec3 scales each axis separately.
   */
  explode?: number | Vec3;
  /** Move every focused part by this much (after exploding), to lift a section clear of the rest. */
  lift?: Vec3;
  /** Show the L2 motor's thrust curve under the text. */
  curve?: boolean;
  /** YouTube video shown over the model. */
  video?: { id: string; title: string; credit: string };
  /** Photos shown under the chapter's text; click one to see it full size. */
  photos?: Photo[];
};

export type Photo = { src: string; caption: string };

export type Project = {
  slug: string;
  /** Short name for tiles and links, e.g. "Onyx II". */
  name: string;
  /** Browser tab title. */
  title: string;
  /** Middle of the page header, e.g. "Level 2 rocket · Fusion 360 · OpenRocket". */
  kicker: string;
  description: string;
  modelUrl: string;
  /**
   * CAD frame to viewer frame, as the three rows of a rotation matrix:
   * viewer x = axes[0] · cad, viewer y = axes[1] · cad, viewer z = axes[2] · cad.
   */
  axes: [Vec3, Vec3, Vec3];
  /** Resting orientation, Euler angles (x, y, z) applied in ZYX order. */
  base: Vec3;
  /** Idle motion: roll about the long axis (rockets) or turn like a turntable. */
  idle: "roll" | "turn";
  chapters: Chapter[];
  labels: Record<string, string>;
  /** A mechanism that runs on its own, opening and closing like the real thing. */
  motion?: Motion;
};

export type Motion = {
  /** Seconds for one open-and-close cycle. */
  period: number;
  /** Fraction of the cycle spent moving each way (the rest is spent holding open, then closed). */
  travel: number;
  /** Chapter ids where it runs; it rests closed in the others. Omit to run in every chapter. */
  chapters?: string[];
  /** Parts that turn, in the CAD frame: about `axis` through `pivot`, by `angle` degrees when fully open. */
  parts: { name: string; pivot: Vec3; axis: Vec3; angle: number }[];
};

export const partLabel = (project: Project, name: string) => project.labels[name] ?? name;
