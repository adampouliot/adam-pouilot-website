import * as THREE from "three";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import type { Model } from "./types";

/* The CAD models, made ready to be drawn in ink: each part as a solid, a
   smooth skin for its outline, and its sharp edges. */

export type Shape = {
  name: string;
  box: THREE.Box3;
  solid: THREE.BufferGeometry;
  skin: THREE.BufferGeometry;
  edges: LineSegmentsGeometry;
};

/** What the worker is asked for, and what it sends back for each part. */
export type Source = Pick<Model, "slug" | "axes"> & { url: string };
export type Raw = {
  name: string;
  /** Positions and normals. */
  solid: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>];
  skin: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>];
  index: Uint32Array<ArrayBuffer>;
  edges: Float32Array<ArrayBuffer>;
};

/** CAD frame to viewer frame for a model. */
export const toViewOf = ({ axes: [a, b, c] }: Pick<Model, "axes">) =>
  new THREE.Matrix4().set(...a, 0, ...b, 0, ...c, 0, 0, 0, 0, 1);

let worker: Worker | undefined;
const cache = new Map<string, Promise<Shape[]>>();

/** A model's shapes, worked out once. */
export function shapesOf(model: Model): Promise<Shape[]> {
  let shapes = cache.get(model.slug);
  if (!shapes) {
    shapes = ask(model).then((raw) => raw.map(toShape));
    cache.set(model.slug, shapes);
  }
  return shapes;
}

function ask({ slug, axes, modelUrl }: Model): Promise<Raw[]> {
  const w = (worker ??= new Worker(new URL("./shapes.worker.ts", import.meta.url), {
    type: "module",
  }));
  return new Promise((resolve, reject) => {
    const answer = ({ data }: MessageEvent<{ slug: string; raw?: Raw[]; error?: string }>) => {
      if (data.slug !== slug) return;
      w.removeEventListener("message", answer);
      if (data.raw) resolve(data.raw);
      else reject(new Error(data.error));
    };
    w.addEventListener("message", answer);
    const url = new URL(modelUrl, window.location.href).href;
    w.postMessage({ slug, axes, url } satisfies Source);
  });
}

const toGeometry = ([position, normal]: Raw["solid"]) =>
  new THREE.BufferGeometry()
    .setAttribute("position", new THREE.BufferAttribute(position, 3))
    .setAttribute("normal", new THREE.BufferAttribute(normal, 3));

function toShape({ name, solid, skin, index, edges }: Raw): Shape {
  const smooth = toGeometry(skin).setIndex(new THREE.BufferAttribute(index, 1));
  smooth.computeBoundingBox();
  return {
    name,
    box: smooth.boundingBox!.clone(),
    solid: toGeometry(solid),
    skin: smooth,
    edges: new LineSegmentsGeometry().setPositions(edges),
  };
}
