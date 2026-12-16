/**
 * Shapes of the 3D project walkthroughs. Each project is a CAD model split
 * into named parts plus a few scenes that pull some of those parts apart.
 *
 * Offsets are millimetres in the viewer's frame: x runs along the model's
 * long axis (to the right), y is up, z points toward the viewer.
 */

export type Vec3 = [number, number, number];

export type Scene = {
  /** The one thing this scene says. */
  text: string;
  /** Parts filled in green: what the text is about. */
  green?: string[];
  /** Parts drawn bright; every other part is dimmed. All of them if left out. */
  focus?: string[];
  /** Parts the camera fits to, when not every part in focus (a map's core rather than its outskirts). */
  frame?: string[];
  offsets?: Record<string, Vec3>;
  /**
   * Push every part in focus without an offset away from the middle by this
   * multiple of its distance from it, on each axis (an exploded view).
   */
  explode?: Vec3;
  /** Move these parts by `liftBy`, to set a section apart from the rest. */
  lift?: string[];
  liftBy?: Vec3;
  /** The real thing, shown full screen after the drawing. */
  photo?: Photo;
};

export type Photo = {
  src: string;
  alt: string;
  text: string;
  /** Which part of the picture to keep in view (CSS object-position). */
  position?: string;
  /** YouTube id; the photo then plays it. */
  video?: string;
};

/** A CAD model and which way up it goes. */
export type Model = {
  slug: string;
  modelUrl: string;
  /**
   * CAD frame to viewer frame, as the three rows of a rotation matrix:
   * viewer x = axes[0] · cad, viewer y = axes[1] · cad, viewer z = axes[2] · cad.
   */
  axes: [Vec3, Vec3, Vec3];
  /** A mechanism that runs on its own, opening and closing like the real thing. */
  motion?: Motion;
};

export type Project = Model & {
  /** Short name, set very large, e.g. "Onyx II". */
  name: string;
  /** Browser tab title. */
  title: string;
  description: string;
  /** Resting orientation, Euler angles (x, y, z) applied in ZYX order. */
  base: Vec3;
  /** Idle motion: roll about the long axis (rockets) or turn like a turntable. */
  idle: "roll" | "turn";
  scenes: Scene[];
  labels: Record<string, string>;
};

export type Motion = {
  /** Seconds for one open-and-close cycle. */
  period: number;
  /** Fraction of the cycle spent moving each way (the rest is spent holding open, then closed). */
  travel: number;
  /** Scenes where it runs, counted from 0; it rests closed in the others. Omit to run in all of them. */
  scenes?: number[];
  /** Parts that turn, in the CAD frame: about `axis` through `pivot`, by `angle` degrees when fully open. */
  parts: { name: string; pivot: Vec3; axis: Vec3; angle: number }[];
};

export const partLabel = (project: Project, name: string) => project.labels[name] ?? name;
