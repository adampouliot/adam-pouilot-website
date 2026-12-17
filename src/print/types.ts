import type { ReactNode } from "react";

/**
 * Offsets are in the model's units in the viewer's frame: x runs along the
 * model's long axis (to the right), y is up, z points toward the viewer.
 */
export type Vec3 = [number, number, number];

/** A CAD model and which way up it goes. */
export type Model = {
  slug: string;
  modelUrl: string;
  /**
   * CAD frame to viewer frame, as the three rows of a rotation matrix:
   * viewer x = axes[0] · cad, viewer y = axes[1] · cad, viewer z = axes[2] · cad.
   */
  axes: [Vec3, Vec3, Vec3];
  /** A mechanism: these parts turn about `axis` through `pivot` (CAD frame), by `angle` degrees when fully open. */
  motion?: { name: string; pivot: Vec3; axis: Vec3; angle: number }[];
};

/** What a drawing is of: one model, or several standing together. */
export type Figure = { model: Model; at?: Vec3; turn?: Vec3; stand?: boolean }[];

/**
 * How the drawing looks at one moment. Parts are named as in the CAD; with
 * several models, "l1-rocket" is a whole model and "l1-rocket/Nose cone" a part.
 */
export type Pose = {
  /** How it is turned, in radians: tilted toward you, around the vertical, then on the paper. */
  view?: Vec3;
  /** The same on a phone, if it has to be another way round there. */
  tallView?: Vec3;
  /** The only models, or parts, that are there at all. */
  only?: string[];
  /** Parts in the second colour: what the text is about. */
  spot?: string[];
  /** Parts drawn solid; the others are only faint outlines. All of them if left out. */
  focus?: string[];
  /** Parts that have to fit on the sheet, when that isn't every part in focus. */
  frame?: string[];
  /** Use the whole sheet, as large as it can be there without going behind the text. */
  whole?: boolean;
  /** Drawn larger (over 1) or smaller than what just fits. */
  size?: number;
  offsets?: Record<string, Vec3>;
  /**
   * Push every part in focus without an offset away from the middle by this
   * multiple of its distance from it, on each axis (an exploded view).
   */
  explode?: Vec3;
  /** Move these parts by `liftBy`, to set a section apart from the rest. */
  lift?: string[];
  liftBy?: Vec3;
  /** Parts that can be drawn larger than they are, as on a tourist map, so that they can be seen.
      The ones listed together grow as one, so that they stay clear of each other. There is
      room for it on the sheet whether or not they are `grown`. */
  grow?: string[][];
  growBy?: number;
  grown?: boolean;
  /** Weight of the lines; 1 if left out. */
  pen?: number;
  /** How far the mechanism is open, 0 to 1. */
  open?: number;
};

export type Photo = {
  src: string;
  alt: string;
  /** Width and height. It is always shown whole. */
  size: [number, number];
  /** Unless it fills the sheet, with the type on top: then this part of it stays in view. */
  fills?: [number, number];
  /** A colour from it, to read the type on until it has loaded. */
  ground?: string;
};

/** One thing a sheet says, and what it shows meanwhile: a drawing, a photo, or a number. */
export type Beat = Pose & {
  /** Given which of its `photos` is up, if it has those. */
  text: ReactNode | ((up: number) => ReactNode);
  photo?: Photo;
  /** Instead of one photo, some in the same shape. The first is up to begin with, and pointing at
      something in the text with `data-photo` brings up the one it says. */
  photos?: Photo[];
  /** Set very large, in place of a drawing. */
  number?: string;
};

/** The colours a sheet is printed in. Everything on it is one of these. */
export type Look = { paper: string; ink: string; blank: string; spot: string };

/** A project with a walkthrough of its own. */
export type Project = Model & {
  /** Short name, set very large, e.g. "Onyx II". */
  name: string;
  /** Browser tab title. */
  title: string;
  description: string;
  /** How it lies on the sheet, unless a beat turns it. */
  view: Vec3;
  /** What else is drawn, in beats that don't say `only`. */
  beside?: Figure;
  beats: (Beat & {
    text: string;
    /** Words in the text that open another project, by its slug. */
    links?: Record<string, string>;
    /** YouTube id of a film to offer. */
    film?: string;
  })[];
  /** Names for the parts, where the CAD's own won't do. */
  labels: Record<string, string>;
};
